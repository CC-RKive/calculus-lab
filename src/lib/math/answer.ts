/**
 * 答案判定。
 *
 * 原則：
 * - 不用字串比較判定數學式。
 * - 符號化簡證明差為 0 → 判定正確。
 * - 任一數值樣本點明確不同 → 判定錯誤（反例即證明不等價）。
 * - 數值一致但無法符號確認 → 回報「無法自動確認」，不宣稱必然等價。
 */
import type { MathNode } from 'mathjs'
import { math, parseExpression, parseNumber, tryParse, normalizeInput } from './parser'
import type { Question, SpecialAnswer } from '../../types/content'

export type Verdict = 'correct' | 'incorrect' | 'uncertain' | 'invalid'

export interface CheckResult {
  verdict: Verdict
  message: string
}

export const UNCERTAIN_MESSAGE = '目前無法自動確認此答案是否等價，請參考完整解答。'

const SPECIAL_PATTERNS: [SpecialAnswer, RegExp][] = [
  ['DNE', /^(dne|不存在|does\s*not\s*exist)$/i],
  ['NEG_INF', /^(neg_inf|-\s*(inf|infinity|∞)|負無窮(大)?)$/i],
  ['INF', /^(\+?\s*(inf|infinity|∞)|正?無窮(大)?)$/i],
  ['NO_SOLUTION', /^(no_solution|無解|no\s*solution|none)$/i],
]

export function parseSpecial(input: string): SpecialAnswer | null {
  const s = input.trim()
  for (const [k, re] of SPECIAL_PATTERNS) if (re.test(s)) return k
  return null
}

export const SPECIAL_LABEL: Record<SpecialAnswer, string> = {
  DNE: '不存在 (DNE)',
  INF: '∞',
  NEG_INF: '−∞',
  NO_SOLUTION: '無解',
}

/** 比對數值答案。correct 可以是數字字串、數學常數式或特殊答案。 */
export function checkNumeric(input: string, correct: string, tolerance = 1e-6): CheckResult {
  const special = parseSpecial(input)
  const correctSpecial = parseSpecial(correct)
  if (correctSpecial) {
    return special === correctSpecial
      ? { verdict: 'correct', message: '正確！' }
      : { verdict: 'incorrect', message: special ? '答案不正確。' : '答案不正確，提示：答案可能是「不存在」或「∞」這類特殊值。' }
  }
  if (special) return { verdict: 'incorrect', message: '答案不正確：此極限／值存在且為有限實數。' }
  const v = parseNumber(input)
  if (v === null) return { verdict: 'invalid', message: '無法辨識此數值，可輸入如 3、-0.5、1/2、pi/4、sqrt(2)。' }
  const c = parseNumber(correct)
  if (c === null) return { verdict: 'uncertain', message: UNCERTAIN_MESSAGE }
  const tol = Math.max(tolerance, 1e-9 * Math.abs(c))
  return Math.abs(v - c) <= tol ? { verdict: 'correct', message: '正確！' } : { verdict: 'incorrect', message: '答案不正確。' }
}

function isZeroNode(node: MathNode): boolean {
  if (node.type === 'ConstantNode') return (node as unknown as { value: number }).value === 0
  return false
}

function symbolicDifferenceIsZero(a: MathNode, b: MathNode, upToConstant: boolean, variables: string[]): boolean {
  try {
    const diff = new math.OperatorNode('-', 'subtract', [new math.ParenthesisNode(a), new math.ParenthesisNode(b)])
    const simplified = math.simplify(diff)
    if (isZeroNode(simplified)) return true
    // 多項式／有理式：展開後再判斷（rationalize 對非有理式會拋出錯誤）
    try {
      if (isZeroNode(math.rationalize(diff) as MathNode)) return true
    } catch {
      /* 非有理式 */
    }
    if (upToConstant) {
      return variables.every((v) => isZeroNode(math.simplify(math.derivative(simplified, v))))
    }
  } catch {
    /* 化簡失敗 → 交由數值檢查 */
  }
  return false
}

/** 產生確定性的樣本點（避開整數與常見特殊點）。 */
function samplePoints(count: number, vars: string[]): Record<string, number>[] {
  const pts: Record<string, number>[] = []
  let seed = 12345
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed / 2147483648
  }
  for (let i = 0; i < count; i++) {
    const p: Record<string, number> = {}
    for (const v of vars) {
      // 混合小範圍與較大範圍
      const r = rand()
      p[v] = i % 3 === 0 ? (r - 0.5) * 2.2 + 0.0137 : i % 3 === 1 ? r * 6 + 0.031 : (r - 0.5) * 16 + 0.071
    }
    pts.push(p)
  }
  return pts
}

/** 比對數學式答案。 */
export function checkExpression(input: string, correct: string, opts: { variables?: string[]; upToConstant?: boolean; accepted?: string[] } = {}): CheckResult {
  const vars = opts.variables ?? ['x']
  const raw = input.replace(/\+\s*C\s*$/i, '') // 不定積分：允許結尾寫 + C
  const parsed = tryParse(raw, vars)
  if (!parsed.ok) return { verdict: 'invalid', message: parsed.error }
  const target = parseExpression(correct, vars)
  const candidates = [target, ...(opts.accepted ?? []).map((a) => parseExpression(a, vars))]

  for (const t of candidates) {
    if (symbolicDifferenceIsZero(parsed.expr.node, t.node, !!opts.upToConstant, vars)) {
      return { verdict: 'correct', message: opts.upToConstant ? '正確！（不定積分請記得 + C）' : '正確！' }
    }
  }

  // 數值檢查：尋找反例
  const points = samplePoints(80, vars)
  let compared = 0
  let constantOffset: number | null = null
  for (const p of points) {
    const a = parsed.expr.evaluate(p)
    const b = target.evaluate(p)
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue
    compared++
    if (opts.upToConstant) {
      const d = a - b
      if (constantOffset === null) constantOffset = d
      else if (Math.abs(d - constantOffset) > 1e-6 * Math.max(1, Math.abs(d))) return { verdict: 'incorrect', message: '答案不正確（與正確答案相差的不只是一個常數）。' }
    } else if (Math.abs(a - b) > 1e-7 * Math.max(1, Math.abs(b))) {
      return { verdict: 'incorrect', message: `答案不正確。例如在 ${vars.map((v) => `${v}=${p[v].toFixed(3)}`).join(', ')} 時，你的答案為 ${a.toPrecision(5)}，正確值為 ${b.toPrecision(5)}。` }
    }
  }
  if (compared === 0) return { verdict: 'uncertain', message: UNCERTAIN_MESSAGE }
  return { verdict: 'uncertain', message: `你的答案在 ${compared} 個樣本點與正確答案數值一致，但系統無法以符號運算嚴格確認等價。${UNCERTAIN_MESSAGE}` }
}

/** 依題型判定使用者答案。 */
export function checkAnswer(q: Question, answer: string | number | number[]): CheckResult {
  switch (q.questionType) {
    case 'single':
    case 'truefalse':
      return answer === q.correctAnswer ? { verdict: 'correct', message: '正確！' } : { verdict: 'incorrect', message: '答案不正確。' }
    case 'multiple': {
      const a = [...(answer as number[])].sort()
      const c = [...(q.correctAnswer as number[])].sort()
      return a.length === c.length && a.every((v, i) => v === c[i]) ? { verdict: 'correct', message: '正確！' } : { verdict: 'incorrect', message: '答案不完全正確（需選出所有正確選項）。' }
    }
    case 'numeric': {
      const res = checkNumeric(String(answer), String(q.correctAnswer), q.tolerance)
      if (res.verdict === 'incorrect' && q.acceptedAnswers?.some((acc) => checkNumeric(String(answer), acc, q.tolerance).verdict === 'correct')) return { verdict: 'correct', message: '正確！' }
      return res
    }
    case 'expression':
      return checkExpression(String(answer), String(q.correctAnswer), { variables: q.variables, upToConstant: q.upToConstant, accepted: q.acceptedAnswers })
    case 'proof':
      return { verdict: 'uncertain', message: '證明題無法自動評分，請對照參考解答與自我評分標準。' }
  }
}

export { normalizeInput }
