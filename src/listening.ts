import { buildPlan, edit, initial, tokenize, type Word } from './edl'
import { createMixer } from './mix'
import { encodeWav } from './wav'
import type { AudioSource } from './source'

/** Comparison uses the same three seconds in both conditions. Only the second
 * half of the excerpt can change. No additional processing in the control. */
export async function prepareListening(source: AudioSource, words: Word[]) {
  const rate = source.sampleRate
  if (source.numberOfChannels !== 1 || rate !== 24000) throw Error('Expected the 24 kHz mono voice example')
  // Model a recognizer that timestamps the next consonant 30 ms late.
  const tokens = tokenize(
    words.map((w) => (w.text === 'Greek' ? { ...w, start: w.start + 0.03 } : w)),
    source.duration,
  )
  const index = tokens.findIndex((t) => t.text === 'really')
  const next = tokens[index + 1]
  if (index < 0 || next?.text !== 'Greek') throw Error('Unexpected example timings')
  const changed = edit(initial(tokens), { type: 'toggle', indices: [index] })
  const plan = buildPlan(changed.tokens, source.duration)
  const start = tokens[index].start
  const from = Math.round(2.9 * rate)
  const length = 3 * rate
  const splice = Math.round(start * rate)
  const [head] = await source.read(from, splice)
  const second = Math.round(next.start * rate)
  const [tail] = await source.read(second, second + length - head.length)
  const hard = new Float32Array(length)
  hard.set(head)
  hard.set(tail, head.length)
  const [smooth] = await createMixer(source, plan.clips).read(from, from + length)
  const preview = [hard, smooth]
  return {
    preview,
    rate,
    cuts: [next.start, plan.cuts[0].end].map((t) => [Math.round(start * 1000), Math.round(t * 1000)]),
    async encode(index: number, format: 'wav' | 'mp3') {
      const pcm = preview[index]
      const excerpt: AudioSource = {
        numberOfChannels: 1,
        sampleRate: rate,
        duration: 3,
        length,
        peaks: new Float32Array(0),
        read: async (a, b) => [pcm.slice(a, b)],
      }
      const encode = format === 'wav' ? encodeWav : (await import('./mp3')).encodeMp3
      return encode(excerpt, [{ start: 0, end: 3 }])
    },
  }
}

/** Level-match decoded audio. Lower the common RMS target if either would clip. */
export function levelPair(pair: Float32Array[]) {
  if (pair.length !== 2) throw Error('Expected two versions')
  let target = 0.065
  const rms = pair.map((data) => {
    let sq = 0,
      peak = 0
    for (const value of data) {
      sq += value * value
      peak = Math.max(peak, Math.abs(value))
    }
    const level = Math.sqrt(sq / data.length)
    if (!Number.isFinite(level) || !level) throw Error('Empty or invalid audio')
    target = Math.min(target, (0.95 * level) / peak)
    return level
  })
  return pair.map((data, i) => data.map((value) => value * (target / rms[i])))
}
