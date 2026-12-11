import type { ErrorCategory } from './content'

export interface AttemptRecord {
  id?: number
  questionId: string
  answer: string
  verdict: 'correct' | 'incorrect' | 'uncertain' | 'self-correct' | 'self-incorrect'
  hintsUsed: number
  viewedSolution: boolean
  timeSec: number
  at: string // ISO
}

/** 每道題目的學習狀態（錯題本與間隔複習共用）。 */
export interface ItemState {
  questionId: string
  attempts: number
  correctCount: number
  wrongCount: number
  hintsUsedTotal: number
  lastResult: 'correct' | 'correct-with-help' | 'wrong'
  lastAnswer: string
  lastAt: string
  intervalIdx: number
  nextReview: string | null // ISO 日期 (YYYY-MM-DD)
  inMistakes: boolean
  errorCategory: ErrorCategory
}

export interface LessonProgress {
  lessonId: string
  firstVisitedAt: string
  completedAt: string | null
  timeSec: number
}

export interface StudyDay { date: string; seconds: number }
export interface Favorite { key: string; at: string }

export interface DiagnosticResult {
  at: string
  scores: Record<string, { correct: number; total: number }>
  recommendedStart: string
}

export interface BackupData {
  attempts: AttemptRecord[]
  items: ItemState[]
  lessons: LessonProgress[]
  studyLog: StudyDay[]
  favorites: Favorite[]
  diagnostic: DiagnosticResult | null
  weeklyGoalMinutes: number
}

export interface BackupFile {
  app: 'calculus-lab'
  schemaVersion: number
  exportedAt: string
  data: BackupData
}

export const CURRENT_SCHEMA_VERSION = 2
