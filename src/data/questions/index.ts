import type { Question } from '../../types/content'
import { questionsM01M02 } from './m01-m02'
import { questionsM03 } from './m03'
import { questionsM04 } from './m04'

export const ALL_QUESTIONS: Question[] = [...questionsM01M02, ...questionsM03, ...questionsM04]
export const questionById = new Map(ALL_QUESTIONS.map((q) => [q.id, q]))
export const questionsForLesson = (lessonId: string) => ALL_QUESTIONS.filter((q) => q.lessonId === lessonId)
export const questionsForModule = (moduleId: string) => ALL_QUESTIONS.filter((q) => q.moduleId === moduleId)
