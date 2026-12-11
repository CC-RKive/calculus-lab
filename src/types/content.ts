/** 教材、題庫與參考資料的資料型別。教材與程式邏輯分離，新增內容只需新增資料。 */

export type Difficulty = 1 | 2 | 3 | 4
export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  1: 'Level 1 · Beginner',
  2: 'Level 2 · Intermediate',
  3: 'Level 3 · Advanced',
  4: 'Level 4 · Challenge',
}

export type QuestionType = 'single' | 'multiple' | 'truefalse' | 'numeric' | 'expression' | 'proof'

/** 特殊答案：不存在、無窮大、無解。 */
export type SpecialAnswer = 'DNE' | 'INF' | 'NEG_INF' | 'NO_SOLUTION'

/** 開發期驗證規格，由 scripts/validate-content.ts 以數值方法交叉驗證答案。 */
export type VerifySpec =
  | { type: 'value'; expr: string } // 以 math.js 計算常數式
  | { type: 'limit'; f: string; at: number; side?: 'left' | 'right' }
  | { type: 'limitInf'; f: string } // x → +∞
  | { type: 'equivalent'; expr: string } // 答案式與獨立寫法等價
  | { type: 'derivativeAt'; f: string; at: number }
  | { type: 'derivative'; f: string } // 答案為導函數式
  | { type: 'integral'; f: string; a: number; b: number }
  | { type: 'evalAt'; f: string; at: number }
  | { type: 'manual'; note: string } // 觀念題：人工審閱

export interface Question {
  id: string
  moduleId: string
  lessonId: string
  topic: string
  prerequisites: string[]
  difficulty: Difficulty
  questionType: QuestionType
  /** 題目（可含 $...$ 行內 LaTeX） */
  question: string
  options?: string[]
  /** single/truefalse: 選項索引；multiple: 索引陣列；numeric: 數字或特殊答案；expression: 數學式 */
  correctAnswer: number | number[] | string
  acceptedAnswers?: string[]
  /** 可接受的答案範圍說明（例如「x > 0」） */
  answerDomain?: string
  /** 數值答案容許誤差（絕對） */
  tolerance?: number
  /** expression 題：變數 */
  variables?: string[]
  /** expression 題：答案是否為不定積分（允許相差常數） */
  upToConstant?: boolean
  hints: [string, string, string]
  solutionSteps: string[]
  explanation: string
  commonMistakes: string[]
  relatedLessons: string[]
  estimatedTime: number // 分鐘
  verificationStatus: 'verified-numeric' | 'verified-symbolic' | 'reviewed' | 'draft'
  verify: VerifySpec
  /** 錯題自動分類用 */
  errorCategory: ErrorCategory
}

export type ErrorCategory =
  | 'algebra' | 'function' | 'limit' | 'derivative-rule' | 'integration'
  | 'formula-choice' | 'calculation' | 'sign' | 'domain' | 'comprehension' | 'unclassified'

export const ERROR_CATEGORY_LABEL: Record<ErrorCategory, string> = {
  algebra: '基礎代數錯誤',
  function: '函數觀念錯誤',
  limit: '極限觀念錯誤',
  'derivative-rule': '微分法則錯誤',
  integration: '積分技巧錯誤',
  'formula-choice': '公式選擇錯誤',
  calculation: '計算錯誤',
  sign: '符號錯誤',
  domain: '定義域錯誤',
  comprehension: '題意理解錯誤',
  unclassified: '尚未分類',
}

export interface DerivationStep {
  /** LaTeX 數學式 */
  math: string
  what: string
  why: string
  pitfall?: string
}

export interface WorkedExample {
  level: '基礎' | '標準' | '進階'
  problem: string
  given?: string
  strategy: string
  formula?: string
  steps: string[]
  answer: string
  check: string
  mistakes: string[]
  alternative?: string
}

export interface Lesson {
  id: string
  moduleId: string
  order: number
  title: string
  titleEn: string
  minutes: number
  objectives: string[]
  why: string
  intuition: string[]
  /** 預測問題 */
  predict: { question: string; options: string[]; answer: number; reveal: string }
  /** 對應實驗室 id 與預設參數 */
  lab?: { id: string; preset?: Record<string, string | number> ; caption: string }
  definition: { statement: string; math?: string[]; conditions?: string[]; exceptions?: string[] }
  derivation?: { title: string; steps: DerivationStep[] }
  examples: WorkedExample[]
  misconceptions: { myth: string; truth: string }[]
  further: { resourceId: string; purpose: 'intuition' | 'complete' | 'practice'; note: string }[]
}

export interface ModuleInfo {
  id: string
  stage: 1 | 2 | 3 | 4
  number: number
  title: string
  titleEn: string
  summary: string
  topics: string[]
  prerequisites: string[]
  /** 需要大學微積分之外的先備知識（例如線性代數） */
  extraPrerequisites?: string[]
  status: 'available' | 'partial' | 'planned'
  plannedPhase?: number
}

export interface Resource {
  id: string
  title: string
  author: string
  institution: string
  officialUrl: string
  resourceUrl: string
  language: 'en' | 'zh-Hant' | 'multi'
  resourceType: 'video-course' | 'video-series' | 'textbook-free' | 'textbook-commercial' | 'lecture-notes' | 'interactive-tool' | 'practice' | 'platform'
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'mixed'
  relatedModules: string[]
  relatedLessons: string[]
  estimatedStudyTime: string
  pricing: 'free' | 'freemium' | 'paid'
  hasExercises: boolean
  hasSolutions: boolean | 'partial'
  strengths: string[]
  limitations: string[]
  recommendationReason: string
  communityEvidence: string[] // community-recommendations.json 的 id
  license: string
  lastVerifiedDate: string
  verificationStatus: 'verified-official' | 'verified-search' | 'needs-verification'
  categories: string[]
}

export interface CommunityRecommendation {
  id: string
  resourceIds: string[]
  sourceUrl: string
  platform: string
  publishedDate: string | null
  summary: string
  reasons: string[]
  biasOrLimitations: string
}
