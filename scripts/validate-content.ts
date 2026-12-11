/**
 * 教材與題庫驗證腳本：npm run validate:content
 *
 * 檢查：ID 唯一、分類正確、選項與答案一致、數學式可解析、解答存在、
 * 相關課程存在、題目無明顯重複、資源參照有效，並以數值方法交叉驗證答案。
 * 任何錯誤都會使腳本以非零狀態結束（CI 會因此停止部署）。
 */
import { ALL_QUESTIONS } from '../src/data/questions/index'
import { ALL_LESSONS } from '../src/content/index'
import { MODULES } from '../src/data/modules/curriculum'
import resources from '../src/data/resources/resources.json'
import community from '../src/data/resources/community-recommendations.json'
import mapping from '../src/data/resources/course-mapping.json'
import { parseExpression, parseNumber, math } from '../src/lib/math/parser'
import { checkExpression, parseSpecial } from '../src/lib/math/answer'
import { derivative, estimateLimit, estimateOneSidedLimit, integrate } from '../src/lib/math/numeric'
import type { Question } from '../src/types/content'

const errors: string[] = []
const warnings: string[] = []
const err = (id: string, msg: string) => errors.push(`✗ [${id}] ${msg}`)

const moduleIds = new Set(MODULES.map((m) => m.id))
const lessonIds = new Set(ALL_LESSONS.map((l) => l.id))
const resourceIds = new Set(resources.map((r) => r.id))
const communityIds = new Set(community.map((c) => c.id))

// ───── 課程 ─────
const seenLessons = new Set<string>()
for (const l of ALL_LESSONS) {
  if (seenLessons.has(l.id)) err(l.id, '課程 ID 重複')
  seenLessons.add(l.id)
  if (!moduleIds.has(l.moduleId)) err(l.id, `模組 ${l.moduleId} 不存在`)
  if (!l.id.startsWith(l.moduleId)) err(l.id, '課程 ID 應以模組 ID 開頭')
  if (l.examples.length < 3) err(l.id, '每堂核心課程至少需要 3 個例題')
  const levels = new Set(l.examples.map((e) => e.level))
  for (const lv of ['基礎', '標準', '進階'] as const) if (!levels.has(lv)) err(l.id, `缺少${lv}例題`)
  if (l.predict.answer < 0 || l.predict.answer >= l.predict.options.length) err(l.id, '預測題答案索引超出範圍')
  if (l.misconceptions.length < 2) err(l.id, '常見迷思至少 2 則')
  for (const f of l.further) if (!resourceIds.has(f.resourceId)) err(l.id, `延伸資源 ${f.resourceId} 不存在`)
  if (l.lab && !['function-explorer', 'limit', 'derivative'].includes(l.lab.id)) err(l.id, `實驗室 ${l.lab.id} 不存在`)
  if (l.lab?.preset?.fn) {
    try {
      parseExpression(String(l.lab.preset.fn), ['x', 'a', 'b', 'c', 'h', 'k'])
    } catch (e) {
      err(l.id, `實驗室預設函數無法解析：${(e as Error).message}`)
    }
  }
  const qs = ALL_QUESTIONS.filter((q) => q.lessonId === l.id)
  if (qs.length < 5) warnings.push(`△ [${l.id}] 題目只有 ${qs.length} 題（建議至少 5 題）`)
}

// ───── 題目 ─────
function fnOf(expr: string) {
  const e = parseExpression(expr, ['x'])
  return (x: number) => e.evaluate({ x })
}
function close(a: number, b: number, tol: number) {
  return Math.abs(a - b) <= Math.max(tol, 1e-6 * Math.abs(b))
}

/** 穩健的數值極限：避免 h 過小造成的浮點抵消。 */
function robustLimit(f: (x: number) => number, a: number, side?: 'left' | 'right'): number | null {
  const vals: number[] = []
  for (const k of [3, 4, 5]) {
    const d = Math.pow(10, -k)
    if (side !== 'right') vals.push(f(a - d))
    if (side !== 'left') vals.push(f(a + d))
  }
  if (!vals.every(Number.isFinite)) return null
  const last = vals.slice(-2)
  return (last[0] + last[1]) / 2
}

function verifyQuestion(q: Question) {
  const v = q.verify
  if (v.type === 'manual') return
  const tol = q.tolerance ?? 1e-6
  const correct = String(q.correctAnswer)
  const special = parseSpecial(correct)

  switch (v.type) {
    case 'value':
    case 'evalAt':
    case 'derivativeAt':
    case 'integral':
    case 'limitInf': {
      let expected: number
      if (v.type === 'value') expected = math.evaluate(v.expr) as number
      else if (v.type === 'evalAt') expected = fnOf(v.f)(v.at)
      else if (v.type === 'derivativeAt') expected = derivative(fnOf(v.f), v.at)
      else if (v.type === 'integral') expected = integrate(fnOf(v.f), v.a, v.b)
      else {
        const f = fnOf(v.f)
        const a = f(1e5), b = f(1e6)
        if (!close(a, b, 1e-4)) return err(q.id, `x→∞ 數值尚未收斂（${a} vs ${b}）`)
        expected = b
      }
      const got = parseNumber(correct)
      if (got === null) return err(q.id, `正確答案「${correct}」無法解析為數值`)
      // derivativeAt 為數值微分，容許較大誤差
      const t = v.type === 'derivativeAt' || v.type === 'limitInf' ? Math.max(tol, 1e-4) : Math.max(tol, 1e-9)
      if (!close(got, expected, t)) err(q.id, `答案 ${got} 與驗證值 ${expected} 不符`)
      return
    }
    case 'limit': {
      const f = fnOf(v.f)
      if (special) {
        const est = v.side ? estimateOneSidedLimit(f, v.at, v.side) : estimateLimit(f, v.at)
        const map = { finite: null, posInf: 'INF', negInf: 'NEG_INF', dne: 'DNE' } as const
        if (map[est.kind] !== special) err(q.id, `極限答案 ${special}，但數值估計為 ${est.kind}`)
        return
      }
      const got = parseNumber(correct)
      const est = robustLimit(f, v.at, v.side)
      if (got === null || est === null) return err(q.id, '極限無法驗證（答案或函數值無效）')
      if (!close(got, est, Math.max(tol, 1e-3))) err(q.id, `極限答案 ${got} 與數值估計 ${est} 不符`)
      return
    }
    case 'derivative': {
      if (q.questionType !== 'expression') return err(q.id, 'derivative 驗證只適用於 expression 題')
      // 1) 以 math.js 符號微分比對  2) 以數值微分在多點比對（雙重驗證）
      const sym = math.derivative(parseExpression(v.f, ['x']).node, 'x').toString()
      const res = checkExpression(correct, sym, { variables: q.variables })
      if (res.verdict === 'incorrect' || res.verdict === 'invalid') err(q.id, `答案與符號微分結果 ${sym} 不符`)
      const f = fnOf(v.f), g = fnOf(correct)
      for (const x of [0.37, 1.21, 2.53, -0.81, -1.7]) {
        const n = derivative(f, x), a = g(x)
        if (Number.isFinite(n) && Number.isFinite(a) && !close(a, n, 1e-4 * Math.max(1, Math.abs(n)))) {
          err(q.id, `x=${x} 時答案 ${a} 與數值導數 ${n} 不符`)
          break
        }
      }
      return
    }
    case 'equivalent': {
      const res = checkExpression(correct, v.expr, { variables: q.variables, upToConstant: q.upToConstant })
      if (res.verdict !== 'correct') err(q.id, `答案與獨立寫法 ${v.expr} 未能確認等價（${res.verdict}）`)
      return
    }
  }
}

const seenIds = new Set<string>()
const seenText = new Map<string, string>()
for (const q of ALL_QUESTIONS) {
  if (seenIds.has(q.id)) err(q.id, '題目 ID 重複')
  seenIds.add(q.id)
  if (!/^m\d{2}-q\d{3}$/.test(q.id)) err(q.id, 'ID 格式應為 mXX-qYYY')
  if (!moduleIds.has(q.moduleId)) err(q.id, `模組 ${q.moduleId} 不存在`)
  if (!lessonIds.has(q.lessonId)) err(q.id, `課程 ${q.lessonId} 不存在`)
  if (!q.lessonId.startsWith(q.moduleId)) err(q.id, '課程與模組不一致')
  if (!q.id.startsWith(q.moduleId)) err(q.id, '題目 ID 與模組不一致')
  for (const rl of q.relatedLessons) if (!lessonIds.has(rl)) err(q.id, `相關課程 ${rl} 不存在`)
  if (q.hints.length !== 3 || q.hints.some((h) => !h.trim())) err(q.id, '需要三階段提示')
  if (q.solutionSteps.length === 0) err(q.id, '缺少詳解步驟')
  if (!q.explanation.trim()) err(q.id, '缺少說明')
  const norm = q.question.replace(/\s+/g, '')
  if (seenText.has(norm)) err(q.id, `題目與 ${seenText.get(norm)} 重複`)
  seenText.set(norm, q.id)

  switch (q.questionType) {
    case 'single':
    case 'truefalse':
      if (!q.options || q.options.length < 2) err(q.id, '選擇題需要選項')
      else if (typeof q.correctAnswer !== 'number' || q.correctAnswer < 0 || q.correctAnswer >= q.options.length) err(q.id, '答案索引超出選項範圍')
      if (q.questionType === 'truefalse' && q.options?.length !== 2) err(q.id, '是非題需恰好兩個選項')
      break
    case 'multiple':
      if (!Array.isArray(q.correctAnswer) || q.correctAnswer.length === 0) err(q.id, '多選題答案需為非空陣列')
      else if (q.correctAnswer.some((i) => i < 0 || i >= (q.options?.length ?? 0))) err(q.id, '多選題答案索引超出範圍')
      else if (new Set(q.correctAnswer).size !== q.correctAnswer.length) err(q.id, '多選題答案重複')
      break
    case 'numeric':
      if (typeof q.correctAnswer !== 'string') err(q.id, '數值題答案需為字串')
      else if (!parseSpecial(q.correctAnswer) && parseNumber(q.correctAnswer) === null) err(q.id, `數值答案無法解析：${q.correctAnswer}`)
      break
    case 'expression':
      try {
        parseExpression(String(q.correctAnswer), q.variables ?? ['x'])
        for (const a of q.acceptedAnswers ?? []) parseExpression(a, q.variables ?? ['x'])
      } catch (e) {
        err(q.id, `數學式答案無法解析：${(e as Error).message}`)
      }
      break
    case 'proof':
      if (q.verify.type !== 'manual') err(q.id, '證明題應使用人工審閱')
      if (!q.solutionSteps.some((s) => s.includes('評分'))) err(q.id, '證明題需提供自我評分標準')
      break
  }
  if (q.verificationStatus.startsWith('verified') && q.verify.type === 'manual') err(q.id, '標示為已數值驗證但沒有驗證規格')
  try {
    verifyQuestion(q)
  } catch (e) {
    err(q.id, `驗證時發生錯誤：${(e as Error).message}`)
  }
}

// ───── 參考資料 ─────
const requiredFields = ['id', 'title', 'author', 'institution', 'officialUrl', 'resourceUrl', 'language', 'resourceType', 'difficulty', 'relatedModules', 'relatedLessons', 'estimatedStudyTime', 'pricing', 'hasExercises', 'hasSolutions', 'strengths', 'limitations', 'recommendationReason', 'communityEvidence', 'license', 'lastVerifiedDate', 'verificationStatus']
const seenRes = new Set<string>()
for (const r of resources as Record<string, unknown>[]) {
  const id = String(r.id)
  if (seenRes.has(id)) err(id, '資源 ID 重複')
  seenRes.add(id)
  for (const f of requiredFields) if (!(f in r)) err(id, `資源缺少欄位 ${f}`)
  for (const u of [r.officialUrl, r.resourceUrl]) if (typeof u !== 'string' || !u.startsWith('https://')) err(id, `網址必須為 https：${u}`)
  for (const m of r.relatedModules as string[]) if (!moduleIds.has(m)) err(id, `相關模組 ${m} 不存在`)
  for (const l of r.relatedLessons as string[]) if (!lessonIds.has(l)) err(id, `相關課程 ${l} 不存在`)
  for (const c of r.communityEvidence as string[]) if (!communityIds.has(c)) err(id, `社群證據 ${c} 不存在`)
}
for (const c of community) {
  if (!c.sourceUrl.startsWith('https://')) err(c.id, '社群來源網址必須為 https')
  for (const rid of c.resourceIds) if (!resourceIds.has(rid)) err(c.id, `資源 ${rid} 不存在`)
}
for (const [m, b] of Object.entries(mapping.bundles)) {
  if (!moduleIds.has(m)) err(m, 'bundle 模組不存在')
  for (const rid of Object.values(b)) if (!resourceIds.has(rid)) err(m, `bundle 資源 ${rid} 不存在`)
}

// ───── 報告 ─────
const byModule = ALL_QUESTIONS.reduce<Record<string, number>>((acc, q) => ((acc[q.moduleId] = (acc[q.moduleId] ?? 0) + 1), acc), {})
const verified = ALL_QUESTIONS.filter((q) => q.verify.type !== 'manual').length
console.log(`課程：${ALL_LESSONS.length} 堂　題目：${ALL_QUESTIONS.length} 題（數值／符號驗證 ${verified} 題，人工審閱 ${ALL_QUESTIONS.length - verified} 題）　資源：${resources.length} 筆　社群證據：${community.length} 筆`)
console.log('各模組題數：', byModule)
warnings.forEach((w) => console.log(w))
if (errors.length) {
  errors.forEach((e) => console.error(e))
  console.error(`\n驗證失敗：${errors.length} 個錯誤`)
  process.exit(1)
}
console.log('✓ 所有教材與題庫驗證通過')
