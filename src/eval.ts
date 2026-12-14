import english from './eval-en.json'
import chinese from './eval.json'
import { tokenize, type Token, type Word } from './edl'

export interface Span {
  start: number
  end: number
  label: string
}
export interface EvalCase {
  lang: 'en' | 'zh'
  tokens: Token[]
  keep: Span[]
  cut: Span[]
}
export interface Report {
  source: string
  lang: 'en' | 'zh'
  proposals: number
  correct: number
  falsePositives: number
  missed: number
}

const EN_DURATION = 18
const ZH_DURATION = 22

function load(words: readonly Word[], duration: number): Token[] {
  return tokenize(words, duration)
}

const en = load(english, EN_DURATION)
const zh = load(chinese, ZH_DURATION)

export const evalCases: Record<'en' | 'zh', EvalCase> = {
  en: {
    lang: 'en',
    tokens: en,
    keep: [
      { start: 5, end: 9, label: 'next speaker echoes the question' },
      { start: 29, end: 30, label: 'emphatic repetition' },
      { start: 34, end: 34, label: 'quoted speech' },
    ],
    cut: [
      { start: 10, end: 20, label: 'discarded first take and explicit restart' },
      { start: 38, end: 38, label: 'stutter' },
    ],
  },
  zh: {
    lang: 'zh',
    tokens: zh,
    keep: [
      { start: 3, end: 5, label: '下一位说话人重复提问' },
      { start: 6, end: 12, label: '保留日期，后一句没有重复这个事实' },
      { start: 22, end: 23, label: '强调性重复' },
      { start: 26, end: 26, label: '引用的说话' },
    ],
    cut: [
      { start: 13, end: 17, label: '真正的重录 / 说错重来' },
      { start: 30, end: 30, label: '口吃' },
    ],
  },
}

function overlaps(a: Span, b: { start: number; end: number }) {
  return a.start <= b.end && b.start <= a.end
}

/**
 * Compare one suggestion source's proposals against the labeled spans and return
 * a report. Demo presets and model results are measured separately and are never
 * combined into a single figure.
 */
export function measure(
  source: string,
  lang: 'en' | 'zh',
  proposals: readonly { start: number; end: number }[],
): Report {
  const c = evalCases[lang]
  // One exact match per reference. A proposal that also removes an
  // adjacent word can change meaning even if that word has no keep label.
  const coveredCut = new Set<number>()
  for (const proposal of proposals) {
    const i = c.cut.findIndex((s) => s.start === proposal.start && s.end === proposal.end)
    if (i >= 0 && !c.keep.some((s) => overlaps(s, proposal))) coveredCut.add(i)
  }
  const correct = coveredCut.size
  return {
    source,
    lang,
    proposals: proposals.length,
    correct,
    falsePositives: proposals.length - correct,
    missed: c.cut.length - coveredCut.size,
  }
}
