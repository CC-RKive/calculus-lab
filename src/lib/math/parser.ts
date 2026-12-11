/**
 * 安全的數學式解析器。
 *
 * - 絕不使用 eval / new Function。
 * - 以 math.js 解析為 AST，再逐一檢查節點類型、函數名稱與變數名稱（白名單）。
 * - 限制輸入長度與 AST 深度，避免過度複雜的運算卡住瀏覽器。
 */
import { create, all, type MathNode, type EvalFunction } from 'mathjs'

export const math = create(all, { number: 'number' })

export const MAX_INPUT_LENGTH = 200
export const MAX_DEPTH = 40

/** 允許使用的函數（使用者可輸入的名稱 → math.js 名稱）。 */
const FUNCTION_ALIASES: Record<string, string> = {
  sin: 'sin', cos: 'cos', tan: 'tan',
  sec: 'sec', csc: 'csc', cot: 'cot',
  asin: 'asin', acos: 'acos', atan: 'atan',
  arcsin: 'asin', arccos: 'acos', arctan: 'atan',
  sinh: 'sinh', cosh: 'cosh', tanh: 'tanh',
  exp: 'exp', ln: 'log', log: 'log', log10: 'log10', log2: 'log2',
  sqrt: 'sqrt', cbrt: 'cbrt', abs: 'abs',
  floor: 'floor', ceil: 'ceil', sign: 'sign',
}

const ALLOWED_OPERATORS = new Set(['add', 'subtract', 'multiply', 'divide', 'pow', 'unaryMinus', 'unaryPlus'])
const CONSTANTS = new Set(['pi', 'e'])

export class MathInputError extends Error {}

/** 將常見的 Unicode 數學符號轉為 ASCII。 */
export function normalizeInput(raw: string): string {
  return raw
    .replace(/[²]/g, '^2')
    .replace(/[³]/g, '^3')
    .replace(/[·×]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/[−–]/g, '-')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt')
    .replace(/\*\*/g, '^')
    .trim()
}

function depthOf(node: MathNode): number {
  let max = 0
  node.forEach((child: MathNode) => {
    max = Math.max(max, depthOf(child))
  })
  return max + 1
}

function renameFunctions(root: MathNode): MathNode {
  return root.transform((n: MathNode) => {
    if (n.type !== 'FunctionNode') return n
    const fnNode = n as unknown as { fn: { name: string }; args: MathNode[] }
    const mapped = FUNCTION_ALIASES[fnNode.fn.name] ?? fnNode.fn.name
    // 回傳新節點時 transform 不會再走訪子節點，因此遞迴處理參數
    return new math.FunctionNode(new math.SymbolNode(mapped), fnNode.args.map(renameFunctions))
  })
}

export interface ParsedExpression {
  source: string
  node: MathNode
  variables: string[]
  evaluate: (scope: Record<string, number>) => number
  toTex: () => string
}

/**
 * 解析並驗證數學式。
 * @param input 使用者輸入
 * @param allowedVariables 允許的變數名稱（例如 ['x']）
 */
export function parseExpression(input: string, allowedVariables: string[] = ['x']): ParsedExpression {
  if (typeof input !== 'string') throw new MathInputError('輸入必須是文字')
  const source = normalizeInput(input)
  if (source.length === 0) throw new MathInputError('請輸入數學式')
  if (source.length > MAX_INPUT_LENGTH) throw new MathInputError(`數學式過長（上限 ${MAX_INPUT_LENGTH} 字元）`)
  if (/[;=<>!&|"'`{}[\]\\:?]/.test(source)) throw new MathInputError('數學式包含不允許的字元')

  let node: MathNode
  try {
    node = math.parse(source)
  } catch {
    throw new MathInputError('無法解析此數學式，請檢查括號與運算符號')
  }
  if (depthOf(node) > MAX_DEPTH) throw new MathInputError('數學式巢狀層數過深')

  const allowedVars = new Set(allowedVariables)
  const usedVars = new Set<string>()

  // 第一步：走訪整棵 AST，以白名單驗證每個節點
  node.traverse((n: MathNode, _path: string, parent: MathNode | null) => {
    switch (n.type) {
      case 'ConstantNode': {
        const v = (n as unknown as { value: unknown }).value
        if (typeof v !== 'number' || !Number.isFinite(v)) throw new MathInputError('只允許有限的實數常數')
        return
      }
      case 'ParenthesisNode':
        return
      case 'OperatorNode': {
        const fn = (n as unknown as { fn: string }).fn
        if (!ALLOWED_OPERATORS.has(fn)) throw new MathInputError(`不支援運算子：${(n as unknown as { op: string }).op}`)
        return
      }
      case 'FunctionNode': {
        const fnNode = n as unknown as { fn: MathNode; args: MathNode[] }
        if (fnNode.fn.type !== 'SymbolNode') throw new MathInputError('不支援此函數寫法')
        const name = (fnNode.fn as unknown as { name: string }).name
        if (!FUNCTION_ALIASES[name]) throw new MathInputError(`不支援函數：${name}`)
        if (fnNode.args.length !== 1) throw new MathInputError(`${name} 只接受一個參數`)
        return
      }
      case 'SymbolNode': {
        const name = (n as unknown as { name: string }).name
        const isCallee = parent?.type === 'FunctionNode' && (parent as unknown as { fn: MathNode }).fn === n
        if (isCallee) return
        if (CONSTANTS.has(name)) return
        if (allowedVars.has(name)) {
          usedVars.add(name)
          return
        }
        if (FUNCTION_ALIASES[name]) throw new MathInputError(`函數 ${name} 需要括號，例如 ${name}(x)`)
        throw new MathInputError(`未知的符號：${name}（可用變數：${allowedVariables.join(', ') || '無'}）`)
      }
      default:
        throw new MathInputError('數學式包含不支援的語法')
    }
  })

  // 第二步：將函數別名改寫為 math.js 名稱（例如 ln → log）
  const checked = renameFunctions(node)

  const compiled: EvalFunction = checked.compile()
  return {
    source,
    node: checked,
    variables: [...usedVars],
    evaluate: (scope) => {
      try {
        const r = compiled.evaluate({ ...scope })
        return typeof r === 'number' ? r : NaN // 複數或其他型別視為未定義
      } catch {
        return NaN
      }
    },
    toTex: () => {
      try {
        return checked.toTex({ parenthesis: 'auto', implicit: 'hide' })
      } catch {
        return source
      }
    },
  }
}

/** 嘗試解析，失敗時回傳錯誤訊息。 */
export function tryParse(input: string, vars: string[] = ['x']): { ok: true; expr: ParsedExpression } | { ok: false; error: string } {
  try {
    return { ok: true, expr: parseExpression(input, vars) }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : '無法解析' }
  }
}

/** 解析單一數值答案（支援 1/2、-3.5、pi/4、sqrt(2) 等）。 */
export function parseNumber(input: string): number | null {
  const r = tryParse(input, [])
  if (!r.ok) return null
  const v = r.expr.evaluate({})
  return Number.isFinite(v) ? v : null
}
