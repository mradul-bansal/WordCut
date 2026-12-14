import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { plan, exportEdit } from '../build/wordcut/index.js'
import example from '../examples/two-takes.json' with { type: 'json' }

test('packaged module has no player and runs the documented example', async () => {
  const result = plan(example)
  assert.equal(result.duration, 3)
  assert.equal(result.clips.length, 2)
  assert.equal(result.text, 'Sam: Keep this.\n\nMei: 好。')
  assert.doesNotMatch(exportEdit(example, 'srt'), /um,/)
  const bundle = await readFile('build/wordcut/index.js', 'utf8')
  assert.doesNotMatch(
    bundle,
    /from ["'](react|node:|mediabunny|@google|@huggingface)|mediaHash.worker|new Worker\(/,
  )
  for (const file of ['job-v1', 'edl-v5']) {
    const schema = JSON.parse(await readFile('build/wordcut/' + file + '.schema.json', 'utf8'))
    assert.match(schema.$schema, /2020-12/)
    assert.equal(schema.additionalProperties, false)
  }
})
