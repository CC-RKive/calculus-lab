import { useMemo } from 'react'
import { useStore } from '../app/store'
import { ALL_LESSONS } from '../content'
import { ALL_QUESTIONS } from '../data/questions'
import { MODULES } from '../data/modules/curriculum'
import { masteryOf } from '../lib/learning/mastery'

/** 依實際作答結果計算各課程與模組的熟練度。 */
export function useProgress() {
  const { items, data } = useStore()
  return useMemo(() => {
    const qByLesson = new Map<string, string[]>()
    for (const q of ALL_QUESTIONS) qByLesson.set(q.lessonId, [...(qByLesson.get(q.lessonId) ?? []), q.id])
    const lesson = new Map(ALL_LESSONS.map((l) => [l.id, masteryOf(qByLesson.get(l.id) ?? [], items)]))
    const module = new Map(MODULES.map((m) => {
      const ids = ALL_QUESTIONS.filter((q) => q.moduleId === m.id).map((q) => q.id)
      return [m.id, masteryOf(ids, items)]
    }))
    const completed = new Set(data.lessons.filter((l) => l.completedAt).map((l) => l.lessonId))
    const visited = new Set(data.lessons.map((l) => l.lessonId))
    const overall = masteryOf(ALL_QUESTIONS.map((q) => q.id), items)
    // 推薦下一堂：第一堂未完成或熟練度 < 0.8 的課程
    const next = ALL_LESSONS.find((l) => !completed.has(l.id)) ?? ALL_LESSONS.find((l) => (lesson.get(l.id) ?? 0) < 0.8)
    const lastVisited = [...data.lessons].sort((a, b) => b.firstVisitedAt.localeCompare(a.firstVisitedAt))[0]?.lessonId
    return { lesson, module, completed, visited, overall, next, lastVisited }
  }, [items, data.lessons])
}
