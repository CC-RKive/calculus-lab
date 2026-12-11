/**
 * 學習紀錄備份：匯出、匯入驗證與資料格式遷移（純函式，可測試）。
 */
import { CURRENT_SCHEMA_VERSION, type BackupData, type BackupFile, type ItemState } from '../../types/progress'

export class BackupError extends Error {}

export const EMPTY_DATA: BackupData = {
  attempts: [], items: [], lessons: [], studyLog: [], favorites: [], diagnostic: null, weeklyGoalMinutes: 150,
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isStr = (v: unknown): v is string => typeof v === 'string'
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/**
 * 版本遷移：
 * - v1：使用 `mistakes: string[]` 記錄錯題、items 沒有 inMistakes/errorCategory。
 * - v2：錯題狀態併入 items（inMistakes、errorCategory），新增 weeklyGoalMinutes。
 */
export function migrate(raw: unknown): BackupFile {
  if (!isObj(raw) || raw.app !== 'calculus-lab') throw new BackupError('這不是 Calculus Lab 的備份檔')
  const version = raw.schemaVersion
  if (!isNum(version) || version < 1) throw new BackupError('備份檔缺少有效的版本號')
  if (version > CURRENT_SCHEMA_VERSION) throw new BackupError('此備份來自較新版本的 Calculus Lab，請先更新網站')
  if (!isObj(raw.data)) throw new BackupError('備份檔缺少資料內容')
  let data: Record<string, unknown> = { ...raw.data }

  if (version === 1) {
    const mistakes = new Set(Array.isArray(data.mistakes) ? data.mistakes.filter(isStr) : [])
    const items = Array.isArray(data.items) ? data.items : []
    data = {
      ...data,
      items: items.map((it) => (isObj(it) ? { ...it, inMistakes: mistakes.has(String(it.questionId)), errorCategory: 'unclassified' } : it)),
      weeklyGoalMinutes: 150,
    }
    delete data.mistakes
  }
  return { app: 'calculus-lab', schemaVersion: CURRENT_SCHEMA_VERSION, exportedAt: isStr(raw.exportedAt) ? raw.exportedAt : new Date().toISOString(), data: validateData(data) }
}

function arr<T>(v: unknown, name: string, check: (x: unknown) => x is T): T[] {
  if (v === undefined) return []
  if (!Array.isArray(v)) throw new BackupError(`欄位 ${name} 格式錯誤`)
  if (v.length > 100_000) throw new BackupError(`欄位 ${name} 資料量過大`)
  v.forEach((x, i) => {
    if (!check(x)) throw new BackupError(`欄位 ${name} 第 ${i + 1} 筆資料格式錯誤`)
  })
  return v as T[]
}

const isItem = (x: unknown): x is ItemState =>
  isObj(x) && isStr(x.questionId) && isNum(x.attempts) && isNum(x.correctCount) && isNum(x.wrongCount) && isNum(x.intervalIdx) &&
  (x.nextReview === null || isStr(x.nextReview)) && typeof x.inMistakes === 'boolean' && isStr(x.errorCategory) && isStr(x.lastResult)

export function validateData(d: Record<string, unknown>): BackupData {
  return {
    attempts: arr(d.attempts, 'attempts', (x): x is BackupData['attempts'][number] => isObj(x) && isStr(x.questionId) && isStr(x.verdict) && isStr(x.at)),
    items: arr(d.items, 'items', isItem),
    lessons: arr(d.lessons, 'lessons', (x): x is BackupData['lessons'][number] => isObj(x) && isStr(x.lessonId) && isNum(x.timeSec)),
    studyLog: arr(d.studyLog, 'studyLog', (x): x is BackupData['studyLog'][number] => isObj(x) && isStr(x.date) && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && isNum(x.seconds)),
    favorites: arr(d.favorites, 'favorites', (x): x is BackupData['favorites'][number] => isObj(x) && isStr(x.key)),
    diagnostic: d.diagnostic === null || d.diagnostic === undefined ? null : isObj(d.diagnostic) && isObj(d.diagnostic.scores) ? (d.diagnostic as unknown as BackupData['diagnostic']) : (() => { throw new BackupError('診斷測驗資料格式錯誤') })(),
    weeklyGoalMinutes: isNum(d.weeklyGoalMinutes) ? Math.min(Math.max(d.weeklyGoalMinutes, 10), 3000) : 150,
  }
}

export function makeBackup(data: BackupData, now = new Date()): BackupFile {
  return { app: 'calculus-lab', schemaVersion: CURRENT_SCHEMA_VERSION, exportedAt: now.toISOString(), data }
}

export function parseBackupText(text: string): BackupFile {
  if (text.length > 20_000_000) throw new BackupError('檔案過大')
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new BackupError('檔案不是有效的 JSON')
  }
  return migrate(raw)
}
