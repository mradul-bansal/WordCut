import { test, expect } from '@playwright/test'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { button, jsonFile } from './studioHelpers'
import { plan, exportEdit, type Job } from '../src/sdk'

test('the SDK and Studio exchange real v5 backups in both directions with the original hash', async ({
  page,
}) => {
  const words = JSON.parse(await readFile('src/demo-en.json', 'utf8'))
  const media = 'public/demo-en.mp3'
  const sha256 = createHash('sha256')
    .update(await readFile(media))
    .digest('hex')
  const source = { name: 'demo-en.mp3', duration: 30, sha256 }
  const job: Job = { version: 1, sources: [{ ...source, words }], edits: [{ op: 'cut', indices: [21] }] }
  const project = JSON.parse(exportEdit(job, 'edl'))
  await page.goto('./')
  await button(page, 'Import').click()
  await button(page, 'Project / JSON').click()
  const files = page.locator('.import-dialog input[type=file]')
  await files.first().setInputFiles(media)
  await files.last().setInputFiles(jsonFile(project))
  await button(page, 'Open project').click()
  const filler = button(page, 'um,')
  await expect(filler).toHaveClass(/deleted/)
  await filler.click()
  await page.keyboard.press('Backspace')
  await expect(filler).not.toHaveClass(/deleted/)
  await button(page, 'Export').click()
  await page.getByRole('dialog').getByRole('button', { name: /^JSON/ }).click()
  const pending = page.waitForEvent('download')
  await button(page, 'Export JSON').click()
  const reopened = JSON.parse(await readFile(await (await pending).path(), 'utf8'))
  expect(reopened.audio.sha256).toEqual(sha256)
  const checked = plan({ version: 1, project: reopened, sources: [source] })
  expect(checked.duration).toBeCloseTo(30, 2)
  expect(checked.tokens[21].deleted).toBe(false)
})
