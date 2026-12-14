import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { makeTrack } from '../src/media'
import { prepareListening, levelPair } from '../src/listening'
import words from '../public/voice/words.json'

test('blind comparison removes the same word and isolates overlap and the deliberately late onset', async () => {
  const { buffer } = await makeTrack(
    new File([await readFile('public/voice/before.wav')], 'voice.wav', { type: 'audio/wav' }),
  )
  try {
    const samples = await prepareListening(buffer, words)
    assert.equal(buffer.sampleRate, 24000)
    assert.deepEqual(samples.cuts, [
      [3840, 4400],
      [3840, 4370],
    ])
    const [hard, protectedClip] = samples.preview
    assert.equal(hard.length, 72000)
    assert.equal(protectedClip.length, 72000)
    assert.deepEqual(hard.slice(0, 21000), protectedClip.slice(0, 21000))
    assert.notDeepEqual(hard.slice(22100, 23100), protectedClip.slice(22100, 23100))
    const [raw] = await buffer.read(0, buffer.length)
    assert.deepEqual(
      hard.slice(22600, 23000),
      raw.slice(22600 + Math.round((2.9 + 0.56) * 24000), 23000 + Math.round((2.9 + 0.56) * 24000)),
    )
    assert.deepEqual(
      protectedClip.slice(23000, 24400),
      raw.slice(23000 + Math.round((2.9 + 0.53) * 24000), 24400 + Math.round((2.9 + 0.53) * 24000)),
    )
    for (const [variant, pcm] of [hard, protectedClip].entries()) {
      const bytes = new DataView(await (await samples.encode(variant, 'wav')).arrayBuffer())
      assert.equal(bytes.byteLength, 44 + 2 * pcm.length)
      for (let i = 0; i < pcm.length; i++)
        assert.ok(Math.abs(bytes.getInt16(44 + 2 * i, true) / 32768 - pcm[i]) < 0.0001)
      assert.ok((await samples.encode(variant, 'mp3')).size > 6000)
    }
  } finally {
    buffer.dispose?.()
  }
})
test('matching uses a common RMS level without clipping, silence and invalid inputs fail visibly', () => {
  const a = Float32Array.of(0.2, 0.4, -1)
  const b = Float32Array.of(0.1, 0.2, 0.1)
  const [x, y] = levelPair([a, b])
  const rms = (v: Float32Array) => Math.sqrt(v.reduce((s, n) => s + n * n, 0) / v.length)
  assert.ok(Math.abs(rms(x) - rms(y)) < 1e-6)
  assert.ok([...x, ...y].every((v) => Math.abs(v) <= 0.951))
  assert.throws(() => levelPair([a, new Float32Array(3)]))
  assert.throws(() => levelPair([a, Float32Array.of(0, NaN, 0)]))
  assert.equal(a[2], -1)
})
