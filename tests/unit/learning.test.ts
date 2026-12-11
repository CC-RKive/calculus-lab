import { describe, expect, it } from 'vitest'
import { updateItem, intervalDays, addDays, isDue, INTERVALS } from '../../src/lib/learning/srs'
import { masteryOf, streak, itemScore } from '../../src/lib/learning/mastery'
import { migrate, parseBackupText, makeBackup, EMPTY_DATA, BackupError } from '../../src/lib/storage/backup'
import { CURRENT_SCHEMA_VERSION } from '../../src/types/progress'

const now = new Date(2026, 11, 11, 10)
const base = { questionId: 'q1', answer: 'x', hintsUsed: 0, now, errorCategory: 'calculation' as const }

describe('間隔複習', () => {
  it('初始週期 1/3/7/14/30', () => {
    expect(INTERVALS).toEqual([1, 3, 7, 14, 30])
    expect(intervalDays(5)).toBe(60)
    expect(intervalDays(20)).toBe(180)
  })
  it('答錯：進入錯題本，明天複習', () => {
    const s = updateItem(undefined, { ...base, outcome: 'wrong' })
    expect(s.inMistakes).toBe(true)
    expect(s.nextReview).toBe('2026-12-12')
    expect(s.errorCategory).toBe('calculation')
  })
  it('答錯後再答對 → 延長間隔；再答錯 → 縮回 1 天', () => {
    let s = updateItem(undefined, { ...base, outcome: 'wrong' })
    s = updateItem(s, { ...base, outcome: 'correct' })
    expect(s.intervalIdx).toBe(1)
    expect(s.nextReview).toBe(addDays('2026-12-11', 3))
    s = updateItem(s, { ...base, outcome: 'wrong' })
    expect(s.intervalIdx).toBe(0)
    expect(s.nextReview).toBe('2026-12-12')
  })
  it('使用提示答對 → 間隔不延長', () => {
    let s = updateItem(undefined, { ...base, outcome: 'wrong' })
    s = updateItem(s, { ...base, outcome: 'correct-with-help', hintsUsed: 2 })
    expect(s.intervalIdx).toBe(0)
    expect(s.hintsUsedTotal).toBe(2)
  })
  it('首次即答對的題目不排入複習', () => {
    const s = updateItem(undefined, { ...base, outcome: 'correct' })
    expect(s.nextReview).toBeNull()
    expect(s.inMistakes).toBe(false)
  })
  it('連續答對後離開錯題本', () => {
    let s = updateItem(undefined, { ...base, outcome: 'wrong' })
    for (let i = 0; i < 3; i++) s = updateItem(s, { ...base, outcome: 'correct' })
    expect(s.inMistakes).toBe(false)
    expect(s.nextReview).not.toBeNull()
  })
  it('isDue', () => {
    const s = updateItem(undefined, { ...base, outcome: 'wrong' })
    expect(isDue(s, '2026-12-11')).toBe(false)
    expect(isDue(s, '2026-12-12')).toBe(true)
  })
  it('addDays 跨月跨年', () => expect(addDays('2026-12-30', 3)).toBe('2027-01-02'))
})

describe('熟練度', () => {
  it('未作答為 0；使用提示答對分數較低', () => {
    expect(itemScore(undefined)).toBe(0)
    const a = updateItem(undefined, { ...base, outcome: 'correct' })
    const b = updateItem(undefined, { ...base, questionId: 'q2', outcome: 'correct-with-help' })
    expect(itemScore(a)).toBe(1)
    expect(itemScore(b)).toBeLessThan(1)
    const m = new Map([[a.questionId, a], [b.questionId, b]])
    expect(masteryOf(['q1', 'q2', 'q3'], m)).toBeCloseTo((1 + 0.6) / 3)
  })
  it('連續學習天數', () => {
    const log = [{ date: '2026-12-09', seconds: 300 }, { date: '2026-12-10', seconds: 300 }, { date: '2026-12-11', seconds: 30 }]
    expect(streak(log, '2026-12-11')).toBe(2) // 今天不足 60 秒，從昨天算
    expect(streak([...log, { date: '2026-12-11', seconds: 600 }].slice(1), '2026-12-11')).toBe(2)
    expect(streak([], '2026-12-11')).toBe(0)
  })
})

describe('備份與遷移', () => {
  it('匯出後可匯入（round-trip）', () => {
    const data = { ...EMPTY_DATA, studyLog: [{ date: '2026-12-11', seconds: 120 }], items: [updateItem(undefined, { ...base, outcome: 'wrong' })] }
    const file = parseBackupText(JSON.stringify(makeBackup(data, now)))
    expect(file.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
    expect(file.data.items[0].inMistakes).toBe(true)
    expect(file.data.studyLog).toEqual(data.studyLog)
  })
  it('v1 → v2 遷移：mistakes 陣列併入 items', () => {
    const v1 = {
      app: 'calculus-lab', schemaVersion: 1, exportedAt: '2026-01-01T00:00:00Z',
      data: { items: [{ questionId: 'a', attempts: 2, correctCount: 1, wrongCount: 1, intervalIdx: 0, nextReview: null, lastResult: 'wrong', hintsUsedTotal: 0, lastAnswer: '', lastAt: '' }], mistakes: ['a'] },
    }
    const f = migrate(v1)
    expect(f.data.items[0].inMistakes).toBe(true)
    expect(f.data.items[0].errorCategory).toBe('unclassified')
    expect(f.data.weeklyGoalMinutes).toBe(150)
  })
  it('拒絕無效檔案', () => {
    expect(() => parseBackupText('not json')).toThrow(BackupError)
    expect(() => parseBackupText('{"app":"other"}')).toThrow(BackupError)
    expect(() => parseBackupText(JSON.stringify({ app: 'calculus-lab', schemaVersion: 99, data: {} }))).toThrow(/較新版本/)
    expect(() => parseBackupText(JSON.stringify({ app: 'calculus-lab', schemaVersion: 2, data: { items: [{ bad: 1 }] } }))).toThrow(BackupError)
    expect(() => parseBackupText(JSON.stringify({ app: 'calculus-lab', schemaVersion: 2, data: { studyLog: [{ date: '<script>', seconds: 1 }] } }))).toThrow(BackupError)
  })
})
