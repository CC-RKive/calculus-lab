/**
 * 間隔複習（Spaced Repetition）。
 * 初始週期：1、3、7、14、30 天；之後每次答對加倍（上限 180 天）。
 * 答錯 → 重設為 1 天；使用提示答對 → 維持目前間隔；未使用提示答對 → 延長。
 */
import type { ErrorCategory } from '../../types/content'
import type { ItemState } from '../../types/progress'

export const INTERVALS = [1, 3, 7, 14, 30]
export const MAX_INTERVAL = 180

export function intervalDays(idx: number): number {
  if (idx < INTERVALS.length) return INTERVALS[idx]
  return Math.min(MAX_INTERVAL, 30 * Math.pow(2, idx - INTERVALS.length + 1))
}

export function toDateKey(d: Date): string {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  return toDateKey(new Date(y, m - 1, d + days))
}

export type Outcome = 'correct' | 'correct-with-help' | 'wrong'

export function updateItem(prev: ItemState | undefined, args: { questionId: string; outcome: Outcome; answer: string; hintsUsed: number; now: Date; errorCategory: ErrorCategory }): ItemState {
  const today = toDateKey(args.now)
  const base: ItemState = prev ?? {
    questionId: args.questionId, attempts: 0, correctCount: 0, wrongCount: 0, hintsUsedTotal: 0,
    lastResult: 'wrong', lastAnswer: '', lastAt: '', intervalIdx: 0, nextReview: null, inMistakes: false, errorCategory: args.errorCategory,
  }
  const next: ItemState = {
    ...base,
    attempts: base.attempts + 1,
    hintsUsedTotal: base.hintsUsedTotal + args.hintsUsed,
    lastResult: args.outcome,
    lastAnswer: args.answer,
    lastAt: args.now.toISOString(),
  }
  if (args.outcome === 'wrong') {
    next.wrongCount++
    next.intervalIdx = 0
    next.inMistakes = true
    next.errorCategory = args.errorCategory
    next.nextReview = addDays(today, intervalDays(0))
  } else {
    next.correctCount++
    if (args.outcome === 'correct') {
      // 第一次就答對且未用提示：直接排入較長的週期
      next.intervalIdx = prev ? base.intervalIdx + 1 : 1
    }
    // 只有曾經答錯或已在複習排程中的題目才需要複習
    next.nextReview = next.inMistakes || prev?.nextReview ? addDays(today, intervalDays(next.intervalIdx)) : null
    // 在錯題本中的題目，連續三個週期答對後視為已克服
    if (next.inMistakes && next.intervalIdx >= 3) next.inMistakes = false
  }
  return next
}

export function isDue(item: ItemState, today: string): boolean {
  return item.nextReview !== null && item.nextReview <= today
}
