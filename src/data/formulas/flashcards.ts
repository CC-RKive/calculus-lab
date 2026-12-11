/** 主動回想記憶卡：先看問題、自己回想，再翻面。 */
export interface Flashcard { id: string; lessonId: string; kind: '公式' | '觀念'; front: string; back: string }

const r = String.raw

export const FLASHCARDS: Flashcard[] = [
  { id: 'fc01', lessonId: 'm01-functions', kind: '觀念', front: '函數的定義是什麼？如何從圖形判斷？', back: '每個輸入恰好對應一個輸出。圖形上用垂直線檢驗：任何垂直線最多交圖形一點。' },
  { id: 'fc02', lessonId: 'm01-functions', kind: '觀念', front: '求自然定義域時，最常見的三種限制？', back: '分母 ≠ 0；偶次根號內 ≥ 0；對數的真數 > 0。' },
  { id: 'fc03', lessonId: 'm01-transformations', kind: '觀念', front: r`$f(x-h)+k$ 的圖形如何由 $f(x)$ 移動？`, back: '往右移 h、往上移 k。' },
  { id: 'fc04', lessonId: 'm01-transformations', kind: '公式', front: r`$(f\circ g)(x)$ 的定義？`, back: r`$f(g(x))$：先做 g，再做 f。一般而言 $f\circ g\ne g\circ f$。` },
  { id: 'fc05', lessonId: 'm02-trig', kind: '公式', front: '角度與弧度的換算？', back: r`$180^\circ=\pi$ 弧度。` },
  { id: 'fc06', lessonId: 'm02-trig', kind: '公式', front: '畢氏恆等式？', back: r`$\sin^2\theta+\cos^2\theta=1$` },
  { id: 'fc07', lessonId: 'm02-trig', kind: '公式', front: r`$\sin\frac{\pi}{6},\ \sin\frac{\pi}{4},\ \sin\frac{\pi}{3}$ = ?`, back: r`$\frac12,\ \frac{\sqrt2}{2},\ \frac{\sqrt3}{2}$` },
  { id: 'fc08', lessonId: 'm02-explog', kind: '公式', front: '三條對數律？', back: r`$\ln(xy)=\ln x+\ln y$，$\ln\frac xy=\ln x-\ln y$，$\ln x^p=p\ln x$（$x,y>0$）` },
  { id: 'fc09', lessonId: 'm02-explog', kind: '公式', front: 'e 的極限定義？', back: r`$e=\lim_{n\to\infty}\left(1+\frac1n\right)^n\approx2.71828$` },
  { id: 'fc10', lessonId: 'm03-intuition', kind: '觀念', front: '雙側極限存在的條件？', back: '左極限與右極限都存在且相等。與 f(a) 是否存在無關。' },
  { id: 'fc11', lessonId: 'm03-laws', kind: '公式', front: r`$\lim_{x\to0}\frac{\sin x}{x}$ = ?（條件？）`, back: r`$1$（x 以弧度計）` },
  { id: 'fc12', lessonId: 'm03-laws', kind: '觀念', front: '夾擠定理的內容？', back: r`若 $g\le f\le h$ 且 $\lim g=\lim h=L$，則 $\lim f=L$。` },
  { id: 'fc13', lessonId: 'm03-laws', kind: '公式', front: 'ε-δ 定義？', back: r`$\forall\varepsilon>0\ \exists\delta>0:\ 0<|x-a|<\delta\Rightarrow|f(x)-L|<\varepsilon$` },
  { id: 'fc14', lessonId: 'm03-continuity', kind: '觀念', front: 'f 在 a 連續的三個條件？', back: '① f(a) 有定義 ② 極限存在 ③ 極限等於 f(a)。' },
  { id: 'fc15', lessonId: 'm03-continuity', kind: '觀念', front: '介值定理的條件與結論？', back: 'f 在 [a, b] 連續，N 介於 f(a) 與 f(b) 之間 ⇒ 存在 c ∈ [a, b] 使 f(c) = N。' },
  { id: 'fc16', lessonId: 'm04-definition', kind: '公式', front: '導數的極限定義？', back: r`$f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h}$` },
  { id: 'fc17', lessonId: 'm04-definition', kind: '觀念', front: '可微與連續的關係？', back: '可微 ⇒ 連續；連續 ⇏ 可微（例：|x| 在 0）。' },
  { id: 'fc18', lessonId: 'm04-rules', kind: '公式', front: '乘法法則與商法則？', back: r`$(fg)'=f'g+fg'$；$\left(\frac fg\right)'=\frac{f'g-fg'}{g^2}$` },
  { id: 'fc19', lessonId: 'm04-chain', kind: '公式', front: '鏈鎖律？', back: r`$\frac{d}{dx}f(g(x))=f'(g(x))\,g'(x)$` },
  { id: 'fc20', lessonId: 'm04-chain', kind: '公式', front: r`$(\sin x)',\ (\cos x)',\ (e^x)',\ (\ln x)'$ = ?`, back: r`$\cos x,\ -\sin x,\ e^x,\ \frac1x$` },
]
