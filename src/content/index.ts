import type { Lesson } from '../types/content'
import { precalcLessons } from './precalculus/lessons'
import { limitLessons } from './calculus-1/limits'
import { derivativeLessons } from './calculus-1/derivatives'

export const ALL_LESSONS: Lesson[] = [...precalcLessons, ...limitLessons, ...derivativeLessons].sort((a, b) =>
  a.moduleId === b.moduleId ? a.order - b.order : a.moduleId.localeCompare(b.moduleId),
)
export const lessonById = new Map(ALL_LESSONS.map((l) => [l.id, l]))
export const lessonsForModule = (moduleId: string) => ALL_LESSONS.filter((l) => l.moduleId === moduleId)
export function nextLesson(id: string): Lesson | undefined {
  const i = ALL_LESSONS.findIndex((l) => l.id === id)
  return i >= 0 ? ALL_LESSONS[i + 1] : undefined
}
export function prevLesson(id: string): Lesson | undefined {
  const i = ALL_LESSONS.findIndex((l) => l.id === id)
  return i > 0 ? ALL_LESSONS[i - 1] : undefined
}
