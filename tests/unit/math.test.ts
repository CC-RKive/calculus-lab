import { describe, expect, it } from 'vitest'
import { parseExpression, tryParse, parseNumber } from '../../src/lib/math/parser'
import {
  derivative, secondDerivative, estimateLimit, estimateOneSidedLimit, riemannSum, integrate, geometricArea,
  newtonMethod, findRoots, classifyCriticalPoint, sampleSegments, differenceQuotient,
} from '../../src/lib/math/numeric'
import { checkExpression, checkNumeric, parseSpecial } from '../../src/lib/math/answer'

const fn = (s: string) => {
  const e = parseExpression(s)
  return (x: number) => e.evaluate({ x })
}

describe('安全解析器', () => {
  it('解析基本數學式與函數別名', () => {
    expect(fn('x^2 + 2x + 1')(3)).toBe(16)
    expect(fn('ln(e^2)')(0)).toBeCloseTo(2)
    expect(fn('ln(ln(x))')(Math.E ** Math.E)).toBeCloseTo(1)
    expect(fn('sin(pi/2)')(0)).toBeCloseTo(1)
    expect(fn('x²')(4)).toBe(16)
    expect(fn('√(x)')(9)).toBe(3)
  })
  it('拒絕危險或不支援的輸入', () => {
    for (const bad of ['import("fs")', 'x = 3', 'evaluate("1")', 'f(x)', 'a + b', '[1,2]', 'x; 1', 'createUnit("foo")', 'sin', '"abc"', 'x!']) {
      expect(tryParse(bad).ok, bad).toBe(false)
    }
  })
  it('限制長度', () => {
    expect(tryParse('x+'.repeat(150) + 'x').ok).toBe(false)
  })
  it('未定義處回傳 NaN（不產生複數）', () => {
    expect(fn('sqrt(x)')(-1)).toBeNaN()
    expect(fn('ln(x)')(-1)).toBeNaN()
    expect(fn('1/x')(0)).not.toBe(0)
  })
  it('parseNumber', () => {
    expect(parseNumber('1/2')).toBe(0.5)
    expect(parseNumber('pi/4')).toBeCloseTo(Math.PI / 4)
    expect(parseNumber('x')).toBeNull()
  })
})

describe('導數（已知結果）', () => {
  it('(x²)\' = 2x', () => {
    for (const x of [-2, 0, 1.5, 3]) expect(derivative(fn('x^2'), x)).toBeCloseTo(2 * x, 6)
  })
  it('sin\'(0) = 1', () => expect(derivative(Math.sin, 0)).toBeCloseTo(1, 8))
  it('(e^x)\' = e^x', () => expect(derivative(Math.exp, 1)).toBeCloseTo(Math.E, 6))
  it('二階導數 (x³)\'\' = 6x', () => expect(secondDerivative(fn('x^3'), 2)).toBeCloseTo(12, 3))
  it('割線斜率趨近切線斜率', () => {
    const f = fn('x^2')
    expect(differenceQuotient(f, 1, 0.1)).toBeCloseTo(2.1, 10)
    expect(differenceQuotient(f, 1, 0.001)).toBeCloseTo(2.001, 8)
    expect(differenceQuotient(f, 1, 0)).toBeNaN()
  })
  it('|x| 在 0 不可微：左右差商不同', () => {
    const f = Math.abs
    expect(differenceQuotient(f, 0, 1e-6)).toBeCloseTo(1)
    expect(differenceQuotient(f, 0, -1e-6)).toBeCloseTo(-1)
  })
})

describe('極限（已知結果）', () => {
  it('sin(x)/x → 1', () => {
    const r = estimateLimit(fn('sin(x)/x'), 0)
    expect(r.kind).toBe('finite')
    if (r.kind === 'finite') expect(r.value).toBeCloseTo(1, 5)
  })
  it('可移除不連續 (x²-1)/(x-1) → 2', () => {
    const r = estimateLimit(fn('(x^2-1)/(x-1)'), 1)
    expect(r.kind === 'finite' && Math.abs(r.value - 2) < 1e-5).toBe(true)
  })
  it('1/x 在 0 不存在（左右不同）', () => {
    expect(estimateLimit(fn('1/x'), 0).kind).toBe('dne')
    expect(estimateOneSidedLimit(fn('1/x'), 0, 'right').kind).toBe('posInf')
    expect(estimateOneSidedLimit(fn('1/x'), 0, 'left').kind).toBe('negInf')
  })
  it('1/x² → +∞', () => expect(estimateLimit(fn('1/x^2'), 0).kind).toBe('posInf'))
  it('跳躍不連續 |x|/x 不存在', () => expect(estimateLimit(fn('abs(x)/x'), 0).kind).toBe('dne'))
  it('sin(1/x) 振盪不存在', () => expect(estimateLimit(fn('sin(1/x)'), 0).kind).toBe('dne'))
})

describe('積分（已知結果）', () => {
  it('∫₀³ x² dx = 9', () => {
    expect(integrate(fn('x^2'), 0, 3)).toBeCloseTo(9, 8)
    expect(riemannSum(fn('x^2'), 0, 3, 2, 'simpson')).toBeCloseTo(9, 10) // Simpson 對三次以下多項式精確
  })
  it('左右端點和夾住遞增函數的積分', () => {
    const f = fn('x^2')
    expect(riemannSum(f, 0, 3, 10, 'left')).toBeLessThan(9)
    expect(riemannSum(f, 0, 3, 10, 'right')).toBeGreaterThan(9)
    expect(riemannSum(f, 0, 3, 3, 'left')).toBeCloseTo(5, 10) // (0+1+4)·1
  })
  it('帶符號面積與幾何面積不同：∫₀^{2π} sin x dx', () => {
    expect(integrate(Math.sin, 0, 2 * Math.PI)).toBeCloseTo(0, 8)
    expect(geometricArea(Math.sin, 0, 2 * Math.PI)).toBeCloseTo(4, 4)
  })
})

describe('極值與零點', () => {
  it('x² 在 0 有局部最小值', () => expect(classifyCriticalPoint(fn('x^2'), 0)).toBe('min'))
  it('x³ 在 0 導數為零但不是極值', () => {
    expect(derivative(fn('x^3'), 0)).toBeCloseTo(0, 8)
    expect(classifyCriticalPoint(fn('x^3'), 0)).toBe('neither')
  })
  it('−x² 在 0 為局部最大值', () => expect(classifyCriticalPoint(fn('-x^2'), 0)).toBe('max'))
  it('牛頓法求 √2', () => {
    const xs = newtonMethod(fn('x^2 - 2'), 1)
    expect(xs.at(-1)).toBeCloseTo(Math.SQRT2, 12)
  })
  it('findRoots 不把漸近線當零點', () => {
    expect(findRoots(fn('1/x'), -2, 2)).toEqual([])
    const r = findRoots(fn('x^2 - 1'), -3, 3)
    expect(r.length).toBe(2)
    expect(r[0]).toBeCloseTo(-1, 8)
  })
  it('sampleSegments 在 1/x 的漸近線處斷開', () => {
    const segs = sampleSegments(fn('1/x'), -5, 5, -5, 5, 401)
    expect(segs.length).toBeGreaterThanOrEqual(2)
  })
})

describe('答案判定', () => {
  it('辨識等價數學式', () => {
    expect(checkExpression('x+x', '2x').verdict).toBe('correct')
    expect(checkExpression('x^2+x^2', '2x^2').verdict).toBe('correct')
    expect(checkExpression('2*x*cos(x^2)', 'cos(x^2)*2x').verdict).toBe('correct')
  })
  it('以反例判定錯誤', () => {
    expect(checkExpression('x^2', '2x').verdict).toBe('incorrect')
    expect(checkExpression('sin(x)', 'cos(x)').verdict).toBe('incorrect')
  })
  it('不定積分允許相差常數', () => {
    expect(checkExpression('x^3/3 + 5', 'x^3/3', { upToConstant: true }).verdict).toBe('correct')
    expect(checkExpression('x^3/3 + C', 'x^3/3', { upToConstant: true }).verdict).toBe('correct')
    expect(checkExpression('x^3', 'x^3/3', { upToConstant: true }).verdict).toBe('incorrect')
  })
  it('符號化簡失敗但數值一致 → 回報無法確認，而非宣稱正確', () => {
    const r = checkExpression('sin(x)^2 + cos(x)^2', '1')
    expect(['correct', 'uncertain']).toContain(r.verdict)
    expect(r.verdict).not.toBe('incorrect')
  })
  it('無效輸入', () => expect(checkExpression('x +* ', '2x').verdict).toBe('invalid'))
  it('數值答案：分數、小數與特殊值', () => {
    expect(checkNumeric('1/2', '0.5').verdict).toBe('correct')
    expect(checkNumeric('0.5', '1/2').verdict).toBe('correct')
    expect(checkNumeric('不存在', 'DNE').verdict).toBe('correct')
    expect(checkNumeric('∞', 'INF').verdict).toBe('correct')
    expect(checkNumeric('-inf', 'INF').verdict).toBe('incorrect')
    expect(checkNumeric('3', 'DNE').verdict).toBe('incorrect')
    expect(parseSpecial('-∞')).toBe('NEG_INF')
  })
})
