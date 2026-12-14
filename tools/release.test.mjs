import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

test('release assembly checks version, ships only public inputs and refuses to overwrite', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'wordcut release '))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const pkg = JSON.parse(await readFile('package.json', 'utf8'))
  const script = 'scripts/package-release.sh'
  const stage = join(dir, 'build/distribution')
  const run = () => spawnSync('bash', [script], { cwd: dir, encoding: 'utf8' })
  for (const path of [script, 'package.json', 'build/wordcut', 'schemas', 'examples/two-takes.json']) {
    await cp(path, join(dir, path), { recursive: true })
  }
  const release = join(dir, 'build/release')
  await mkdir(release)
  const wheel = 'wordcut_studio-' + pkg.version + '-py3-none-any.whl'
  const tar = 'zzgtylor-wordcut-' + pkg.version + '.tgz'
  // This test checks selection and checksums. CI installs the real wheel in a fresh environment.
  await writeFile(join(release, 'unrelated.whl'), 'must stay private')
  const missing = run()
  assert.notEqual(missing.status, 0)
  assert.match(missing.stderr, /Missing release input/)
  await writeFile(join(release, wheel), 'fixture')
  await writeFile(join(dir, 'package.json'), JSON.stringify({ ...pkg, version: '0.0.0-stale' }))
  assert.match(run().stderr, /Rebuild the toolkit/)
  await writeFile(join(dir, 'package.json'), JSON.stringify(pkg))
  const built = run()
  assert.equal(built.status, 0, built.stderr)
  const files = [tar, wheel, 'job-v1.schema.json', 'edl-v5.schema.json', 'two-takes.json']
  assert.deepEqual((await readdir(stage)).sort(), [...files, 'SHA256SUMS'].sort())
  const sums = await readFile(join(stage, 'SHA256SUMS'), 'utf8')
  const expected = await Promise.all(
    files.map(
      async (name) =>
        createHash('sha256')
          .update(await readFile(join(stage, name)))
          .digest('hex') +
        '  ' +
        name,
    ),
  )
  assert.deepEqual(sums.trim().split('\n').sort(), expected.sort())
  const retry = run()
  assert.notEqual(retry.status, 0)
  assert.match(retry.stderr, /already exists/)
  assert.equal(await readFile(join(stage, 'SHA256SUMS'), 'utf8'), sums)
})
