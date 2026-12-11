import type { Question } from '../../types/content'

type Q = Omit<Question, 'prerequisites' | 'relatedLessons' | 'estimatedTime' | 'moduleId' | 'verificationStatus'> &
  Partial<Pick<Question, 'prerequisites' | 'relatedLessons' | 'estimatedTime' | 'verificationStatus'>>

/** 填入預設欄位，減少題庫檔案的重複內容。 */
export function q(data: Q): Question {
  const moduleId = data.lessonId.slice(0, 3)
  return {
    prerequisites: [],
    relatedLessons: [data.lessonId],
    estimatedTime: data.difficulty <= 1 ? 2 : data.difficulty === 2 ? 4 : 7,
    verificationStatus: data.verify.type === 'manual' ? 'reviewed' : 'verified-numeric',
    moduleId,
    ...data,
  }
}
