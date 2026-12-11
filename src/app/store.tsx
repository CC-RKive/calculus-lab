/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { BackupData, DiagnosticResult, ItemState } from '../types/progress'
import { EMPTY_DATA, makeBackup, parseBackupText } from '../lib/storage/backup'
import { clearAll, db, loadAll, replaceAll, setMeta } from '../lib/storage/db'
import { toDateKey, updateItem, type Outcome } from '../lib/learning/srs'
import type { Question } from '../types/content'

export type Theme = 'light' | 'dark' | 'system'

interface Store {
  ready: boolean
  storageError: string | null
  data: BackupData
  items: Map<string, ItemState>
  recordAttempt: (q: Question, args: { answer: string; outcome: Outcome; verdict: BackupData['attempts'][number]['verdict']; hintsUsed: number; viewedSolution: boolean; timeSec: number }) => Promise<void>
  visitLesson: (lessonId: string) => Promise<void>
  completeLesson: (lessonId: string) => Promise<void>
  addStudySeconds: (sec: number) => Promise<void>
  toggleFavorite: (key: string) => Promise<void>
  isFavorite: (key: string) => boolean
  saveDiagnostic: (r: DiagnosticResult) => Promise<void>
  setWeeklyGoal: (min: number) => Promise<void>
  exportJson: () => string
  importJson: (text: string) => Promise<void>
  resetAll: () => Promise<void>
  theme: Theme
  setTheme: (t: Theme) => void
}

const Ctx = createContext<Store | null>(null)

function applyTheme(t: Theme) {
  const dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<BackupData>(EMPTY_DATA)
  const [ready, setReady] = useState(false)
  const [storageError, setStorageError] = useState<string | null>(null)
  const [theme, setThemeState] = useState<Theme>(() => (localStorage.getItem('cl-theme') as Theme) || 'system')
  const dataRef = useRef(data)
  dataRef.current = data

  useEffect(() => {
    loadAll()
      .then((d) => setData(d))
      .catch(() => setStorageError('無法使用瀏覽器儲存空間（可能是無痕模式或已停用），學習紀錄將不會保存。'))
      .finally(() => setReady(true))
  }, [])

  useEffect(() => {
    applyTheme(theme)
    if (theme !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = () => applyTheme('system')
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [theme])

  const setTheme = useCallback((t: Theme) => {
    localStorage.setItem('cl-theme', t)
    setThemeState(t)
  }, [])

  const items = useMemo(() => new Map(data.items.map((i) => [i.questionId, i])), [data.items])

  const safe = useCallback(async (fn: () => Promise<void>) => {
    try {
      await fn()
    } catch {
      setStorageError('寫入學習紀錄失敗。請確認瀏覽器允許網站儲存資料。')
    }
  }, [])

  const recordAttempt: Store['recordAttempt'] = useCallback(async (q, a) => {
    const now = new Date()
    const prev = dataRef.current.items.find((i) => i.questionId === q.id)
    const next = updateItem(prev, { questionId: q.id, outcome: a.outcome, answer: a.answer, hintsUsed: a.hintsUsed, now, errorCategory: q.errorCategory })
    const attempt = { questionId: q.id, answer: a.answer.slice(0, 500), verdict: a.verdict, hintsUsed: a.hintsUsed, viewedSolution: a.viewedSolution, timeSec: Math.round(a.timeSec), at: now.toISOString() }
    setData((d) => ({ ...d, items: [...d.items.filter((i) => i.questionId !== q.id), next], attempts: [...d.attempts, attempt] }))
    await safe(async () => {
      const d = await db()
      await d.put('items', next)
      await d.add('attempts', attempt)
    })
  }, [safe])

  const visitLesson = useCallback(async (lessonId: string) => {
    if (dataRef.current.lessons.some((l) => l.lessonId === lessonId)) return
    const rec = { lessonId, firstVisitedAt: new Date().toISOString(), completedAt: null, timeSec: 0 }
    setData((d) => ({ ...d, lessons: [...d.lessons, rec] }))
    await safe(async () => { await (await db()).put('lessons', rec) })
  }, [safe])

  const completeLesson = useCallback(async (lessonId: string) => {
    const prev = dataRef.current.lessons.find((l) => l.lessonId === lessonId)
    const rec = { lessonId, firstVisitedAt: prev?.firstVisitedAt ?? new Date().toISOString(), timeSec: prev?.timeSec ?? 0, completedAt: new Date().toISOString() }
    setData((d) => ({ ...d, lessons: [...d.lessons.filter((l) => l.lessonId !== lessonId), rec] }))
    await safe(async () => { await (await db()).put('lessons', rec) })
  }, [safe])

  const addStudySeconds = useCallback(async (sec: number) => {
    if (sec <= 0) return
    const date = toDateKey(new Date())
    const prev = dataRef.current.studyLog.find((s) => s.date === date)
    const rec = { date, seconds: (prev?.seconds ?? 0) + Math.round(sec) }
    setData((d) => ({ ...d, studyLog: [...d.studyLog.filter((s) => s.date !== date), rec] }))
    await safe(async () => { await (await db()).put('studyLog', rec) })
  }, [safe])

  const toggleFavorite = useCallback(async (key: string) => {
    const exists = dataRef.current.favorites.some((f) => f.key === key)
    if (exists) {
      setData((d) => ({ ...d, favorites: d.favorites.filter((f) => f.key !== key) }))
      await safe(async () => { await (await db()).delete('favorites', key) })
    } else {
      const rec = { key, at: new Date().toISOString() }
      setData((d) => ({ ...d, favorites: [...d.favorites, rec] }))
      await safe(async () => { await (await db()).put('favorites', rec) })
    }
  }, [safe])

  const isFavorite = useCallback((key: string) => data.favorites.some((f) => f.key === key), [data.favorites])

  const saveDiagnostic = useCallback(async (r: DiagnosticResult) => {
    setData((d) => ({ ...d, diagnostic: r }))
    await safe(() => setMeta('diagnostic', r))
  }, [safe])

  const setWeeklyGoal = useCallback(async (min: number) => {
    setData((d) => ({ ...d, weeklyGoalMinutes: min }))
    await safe(() => setMeta('weeklyGoalMinutes', min))
  }, [safe])

  const exportJson = useCallback(() => JSON.stringify(makeBackup(dataRef.current), null, 2), [])

  const importJson = useCallback(async (text: string) => {
    const file = parseBackupText(text) // 驗證失敗會拋出 BackupError
    await replaceAll(file.data)
    setData(await loadAll())
  }, [])

  const resetAll = useCallback(async () => {
    await clearAll()
    setData(EMPTY_DATA)
  }, [])

  const value: Store = { ready, storageError, data, items, recordAttempt, visitLesson, completeLesson, addStudySeconds, toggleFavorite, isFavorite, saveDiagnostic, setWeeklyGoal, exportJson, importJson, resetAll, theme, setTheme }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore must be used inside StoreProvider')
  return s
}
