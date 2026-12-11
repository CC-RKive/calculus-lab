/**
 * 熟練度：依實際作答、提示使用與複習結果計算。
 * 只開啟課程不會增加熟練度。
 */
import type { ItemState, StudyDay } from '../../types/progress'
import { addDays } from './srs'

export function itemScore(item: ItemState | undefined): number {
  if (!item) return 0
  let s = item.lastResult === 'correct' ? 1 : item.lastResult === 'correct-with-help' ? 0.6 : 0
  // 曾答錯但最近答對：依複習次數逐步恢復
  if (s > 0 && item.wrongCount > 0 && item.intervalIdx < 2) s *= 0.8
  return s
}

export function masteryOf(questionIds: string[], items: Map<string, ItemState>): number {
  if (questionIds.length === 0) return 0
  return questionIds.reduce((acc, id) => acc + itemScore(items.get(id)), 0) / questionIds.length
}

export function masteryLabel(m: number): { label: string; tone: 'none' | 'low' | 'mid' | 'high' } {
  if (m === 0) return { label: '尚未練習', tone: 'none' }
  if (m < 0.4) return { label: '需要加強', tone: 'low' }
  if (m < 0.8) return { label: '學習中', tone: 'mid' }
  return { label: '已掌握', tone: 'high' }
}

/** 連續學習天數（今天或昨天有學習紀錄才算連續）。 */
export function streak(log: StudyDay[], today: string): number {
  const days = new Set(log.filter((d) => d.seconds >= 60).map((d) => d.date))
  let cursor = days.has(today) ? today : addDays(today, -1)
  let n = 0
  while (days.has(cursor)) {
    n++
    cursor = addDays(cursor, -1)
  }
  return n
}

export function accuracy(items: ItemState[]): number | null {
  const total = items.reduce((a, i) => a + i.attempts, 0)
  if (total === 0) return null
  return items.reduce((a, i) => a + i.correctCount, 0) / total
}
