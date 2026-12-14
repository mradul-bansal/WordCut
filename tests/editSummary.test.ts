import test from 'node:test'
import assert from 'node:assert/strict'
import { editSummary } from '../src/editSummary'

test('short edits report milliseconds without changing the underlying cut', () => {
  assert.deepEqual(editSummary(30, 29.98), {
    original: '00:30.000',
    removed: '20 ms',
    edited: '00:29.980',
    precise: '20 ms',
  })
  const demo = editSummary(72.6186, 72.6186 - (8.5178 - 8.284))
  assert.equal(demo.removed, '234 ms')
  assert.equal(demo.original, '01:12.619')
  assert.equal(demo.edited, '01:12.385')
  assert.equal(editSummary(1, 0.9998).removed, '<1 ms')
  assert.equal(editSummary(1, 0.999).removed, '1 ms')
})

test('summary ignores floating point residue and carries rounded clocks into the next hour', () => {
  for (const end of [10, 10 - 1e-12, 10 + 1e-12]) assert.equal(editSummary(10, end).removed, '0.0 s')
  const long = editSummary(3600.0002, 3598.8752)
  assert.equal(long.original, '01:00:00.000')
  assert.equal(long.edited, '59:58.875')
  assert.equal(long.removed, '1.1 s')
  assert.equal(long.precise, '1125 ms')
  assert.equal(editSummary(3599.9998, 3599).original, '01:00:00.000')
  assert.equal(editSummary(2, 1.0001).removed, '1.0 s')
})
