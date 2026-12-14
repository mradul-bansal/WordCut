import { fmt } from './edl'

function clock(seconds: number) {
  const ms = Math.round(Math.max(0, seconds) * 1000)
  return fmt(Math.floor(ms / 1000)) + '.' + String(ms % 1000).padStart(3, '0')
}

// Subtract the unrounded clocks. Rounding each time first can hide a small edit.
export function editSummary(original: number, edited: number) {
  const delta = original - edited
  const seconds = delta > 1e-7 ? delta : 0
  const ms = Math.round(seconds * 1000)
  const precise = seconds && !ms ? '<1 ms' : ms + ' ms'
  return {
    original: clock(original),
    removed: seconds > 0 && ms < 1000 ? precise : seconds.toFixed(1) + ' s',
    edited: clock(edited),
    precise,
  }
}
