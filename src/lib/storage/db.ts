/**
 * IndexedDB 學習紀錄。資料只存在目前瀏覽器與裝置，不會上傳。
 */
import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { AttemptRecord, DiagnosticResult, Favorite, ItemState, LessonProgress, StudyDay, BackupData } from '../../types/progress'
import { EMPTY_DATA } from './backup'

interface CalcDB extends DBSchema {
  attempts: { key: number; value: AttemptRecord; indexes: { byQuestion: string } }
  items: { key: string; value: ItemState }
  lessons: { key: string; value: LessonProgress }
  studyLog: { key: string; value: StudyDay }
  favorites: { key: string; value: Favorite }
  meta: { key: string; value: { key: string; value: unknown } }
}

const DB_NAME = 'calculus-lab'
const DB_VERSION = 1
let dbPromise: Promise<IDBPDatabase<CalcDB>> | null = null

export function db(): Promise<IDBPDatabase<CalcDB>> {
  if (!dbPromise) {
    dbPromise = openDB<CalcDB>(DB_NAME, DB_VERSION, {
      upgrade(d) {
        const a = d.createObjectStore('attempts', { keyPath: 'id', autoIncrement: true })
        a.createIndex('byQuestion', 'questionId')
        d.createObjectStore('items', { keyPath: 'questionId' })
        d.createObjectStore('lessons', { keyPath: 'lessonId' })
        d.createObjectStore('studyLog', { keyPath: 'date' })
        d.createObjectStore('favorites', { keyPath: 'key' })
        d.createObjectStore('meta', { keyPath: 'key' })
      },
    })
  }
  return dbPromise
}

export async function getMeta<T>(key: string): Promise<T | undefined> {
  return (await (await db()).get('meta', key))?.value as T | undefined
}
export async function setMeta(key: string, value: unknown) {
  await (await db()).put('meta', { key, value })
}

export async function loadAll(): Promise<BackupData> {
  const d = await db()
  const [attempts, items, lessons, studyLog, favorites, diagnostic, weekly] = await Promise.all([
    d.getAll('attempts'), d.getAll('items'), d.getAll('lessons'), d.getAll('studyLog'), d.getAll('favorites'),
    getMeta<DiagnosticResult>('diagnostic'), getMeta<number>('weeklyGoalMinutes'),
  ])
  return { attempts, items, lessons, studyLog, favorites, diagnostic: diagnostic ?? null, weeklyGoalMinutes: weekly ?? EMPTY_DATA.weeklyGoalMinutes }
}

export async function replaceAll(data: BackupData) {
  const d = await db()
  const tx = d.transaction(['attempts', 'items', 'lessons', 'studyLog', 'favorites', 'meta'], 'readwrite')
  await Promise.all([
    tx.objectStore('attempts').clear(), tx.objectStore('items').clear(), tx.objectStore('lessons').clear(),
    tx.objectStore('studyLog').clear(), tx.objectStore('favorites').clear(), tx.objectStore('meta').clear(),
  ])
  for (const a of data.attempts) { const { id: _id, ...rest } = a; void _id; await tx.objectStore('attempts').add(rest) }
  for (const i of data.items) await tx.objectStore('items').put(i)
  for (const l of data.lessons) await tx.objectStore('lessons').put(l)
  for (const s of data.studyLog) await tx.objectStore('studyLog').put(s)
  for (const f of data.favorites) await tx.objectStore('favorites').put(f)
  if (data.diagnostic) await tx.objectStore('meta').put({ key: 'diagnostic', value: data.diagnostic })
  await tx.objectStore('meta').put({ key: 'weeklyGoalMinutes', value: data.weeklyGoalMinutes })
  await tx.done
}

export async function clearAll() {
  await replaceAll(EMPTY_DATA)
}
