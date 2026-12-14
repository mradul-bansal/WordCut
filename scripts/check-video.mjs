// Node 24 + FFmpeg + a built Studio. Verifies decoded media, not just container durations.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { preview } from 'vite'
import { chromium } from '@playwright/test'
import { initialize, render } from '../tools/media.ts'
import { plan, exportEdit } from '../src/sdk.ts'

import { step, words, makeSource, readFrames, measure } from './video-clock.mjs'
async function studio(browser, path, output) {
  const page = await browser.newPage({ locale: 'en-US', viewport: { width: 1366, height: 768 } })
  try {
    const button = (name) => page.getByRole('button', { name, exact: true })
    page.setDefaultTimeout(120000)
    await page.goto('http://127.0.0.1:4298/WordCut/')
    await button('Import').click()
    await button('Project / JSON').click()
    const files = page.locator('.import-dialog input[type=file]')
    await files.first().setInputFiles(path)
    await files.last().setInputFiles({
      name: 'marks.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(words)),
    })
    await button('Open project').click()
    for (const index of [1, 3]) {
      await button(words[index].text).click()
      await page.keyboard.press('Backspace')
      await page.locator('.token.deleted').filter({ hasText: words[index].text }).waitFor()
    }
    await button('Export').click()
    const download = Promise.race([
      page.waitForEvent('download'),
      page
        .getByRole('dialog')
        .getByRole('alert')
        .innerText()
        .then((t) => {
          throw Error(t)
        }),
    ])
    await button('Export MP4').click()
    await (await download).saveAs(output)
  } finally {
    await page.close()
  }
}

function exchange(job, path, expected) {
  const opts = { fps: 29.97, paths: [path] }
  const modern = exportEdit(job, 'fcpxml', opts)
  const legacy = exportEdit(job, 'xml', opts)
  const frames = (value) => {
    const [num, den = 1] = value.slice(0, -1).split('/').map(Number)
    return num / den / step
  }
  const a = Array.from(
    modern.matchAll(/<asset-clip [^>]*offset="([^"]+)" start="([^"]+)" duration="([^"]+)"/g),
    (m) => m.slice(1).map((v) => Math.round(frames(v))),
  )
  const b = Array.from(
    legacy.matchAll(/<start>(\d+)<\/start><end>(\d+)<\/end><in>(\d+)<\/in><out>(\d+)<\/out>/g),
    (m) => [Number(m[1]), Number(m[3]), Number(m[4]) - Number(m[3])],
  )
  assert.equal(a.length, 3)
  assert.ok(b.length >= 6)
  assert.deepEqual(a, b.slice(0, 3))
  assert.ok(legacy.includes('<timebase>30</timebase><ntsc>TRUE</ntsc>'))
  for (let i = 0; i < 3; i++) {
    const clip = expected.clips[i]
    assert.equal(a[i][0], Math.round(clip.offset / step))
    assert.equal(a[i][1], Math.round(clip.start / step))
    assert.equal(a[i][0] + a[i][2], Math.round((clip.offset + clip.end - clip.start) / step))
  }
  return { modern, legacy }
}

const keep = process.env.WORDCUT_VIDEO_RESULTS
const dir = await mkdtemp(join(keep ? resolve(keep) : tmpdir(), 'wordcut-video-'))
try {
  const server = await preview({
    base: '/WordCut/',
    preview: { host: '127.0.0.1', port: 4298, strictPort: true },
    logLevel: 'error',
  })
  try {
    const executablePath = process.env.WORDCUT_CHROME
    const browser = await chromium.launch({
      executablePath,
      channel: executablePath ? undefined : 'chrome',
      args: ['--disable-webgpu'],
    })
    try {
      const script = join(dir, 'marks.json')
      await writeFile(script, JSON.stringify(words))
      for (const mode of ['portrait', 'rotated', 'vfr']) {
        const path = makeSource(dir, mode)
        const raw = readFrames(path)
        assert.equal(raw.length, mode === 'vfr' ? 270 : 360)
        assert.ok(raw.every((f) => f.source === Math.round(f.at / step)))
        const base = await initialize(script, [path])
        const job = { ...base, edits: [{ op: 'cut', indices: [1, 3] }] }
        const expected = plan(job)
        assert.equal(expected.clips.length, 3)
        if (mode === 'portrait') {
          const { modern, legacy } = exchange(job, path, expected)
          const fcpx = join(dir, 'clock.fcpxml')
          await writeFile(fcpx, modern)
          await writeFile(join(dir, 'clock.xml'), legacy)
          if (process.env.WORDCUT_FCP_DTD)
            execFileSync('xmllint', ['--noout', '--nonet', '--dtdvalid', process.env.WORDCUT_FCP_DTD, fcpx])
        }
        for (const kind of ['studio', 'cli']) {
          const output = join(dir, mode + '-' + kind + '.mp4')
          if (kind === 'studio') await studio(browser, path, output)
          else await render(job, [path], output)
          measure(output, expected, kind, mode)
        }
      }
    } finally {
      await browser.close()
    }
  } finally {
    await server.close()
  }
} finally {
  if (keep) console.error('Test results in', dir)
  else await rm(dir, { recursive: true, force: true })
}
