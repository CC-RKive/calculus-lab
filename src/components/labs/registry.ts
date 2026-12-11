import { lazy, type ComponentType } from 'react'
import type { LabMeta } from './common'

type LabComponent = ComponentType<{ preset?: Record<string, string | number> }>

export const LAB_COMPONENTS: Record<string, React.LazyExoticComponent<LabComponent>> = {
  'function-explorer': lazy(() => import('./FunctionExplorer').then((m) => ({ default: m.FunctionExplorer }))),
  limit: lazy(() => import('./LimitLab').then((m) => ({ default: m.LimitLab }))),
  derivative: lazy(() => import('./DerivativeLab').then((m) => ({ default: m.DerivativeLab }))),
}

export const LABS: LabMeta[] = [
  {
    id: 'function-explorer', number: 1, title: '函數探索器', titleEn: 'Function Explorer',
    summary: '輸入函數、比較圖形、用滑桿調整參數，觀察零點、交點與漸近線。',
    objectives: ['把代數式與圖形連結起來', '觀察參數如何平移、伸縮圖形', '辨認定義域限制、不連續點與垂直漸近線'],
    howTo: ['在「函數 f(x)」輸入數學式，例如 x^2 - 1。', '在「比較函數」輸入第二個函數，觀察交點。', '使用 a、b、c、h、k 作為參數時，會自動出現滑桿。', '拖曳背景平移、滾輪或按鈕縮放；拖曳圓點追蹤座標。'],
    principle: ['圖形上的每一點 (x, f(x)) 都代表一組輸入與輸出。', '零點以「符號變化 + 二分法」數值求得；漸近線以「1/f 的零點且 |f| 很大」數值偵測，結果是近似值。', '繪圖時若相鄰取樣點跳躍過大，會自動斷開曲線，避免把漸近線兩側連起來。'],
    tasks: ['輸入 a*(x-h)^2+k，只拖動 h。頂點往哪裡移？', '輸入 1/(x-2) 與 1/(x^2-4)，各有幾條垂直漸近線？', '比較 sqrt(x) 與 x^2，找出它們的交點。', '輸入 (x^2-1)/(x-1)，圖形看起來像什麼？x = 1 發生什麼事？'],
    questions: [
      { q: '為什麼 (x²−1)/(x−1) 的圖看起來就是直線 y = x + 1？', a: '因為 x ≠ 1 時兩者完全相等；唯一差別是 x = 1 沒有定義（圖上有一個洞，取樣時看不出來）。' },
      { q: 'h 增加時，a(x−h)² + k 往哪個方向移動？', a: '往右。因為頂點在 x = h。' },
    ],
    relatedLessons: ['m01-functions', 'm01-transformations', 'm02-trig', 'm02-explog'],
  },
  {
    id: 'limit', number: 3, title: '極限實驗室', titleEn: 'Limit Lab',
    summary: '從左右兩側逼近、看數值表格、比較各種極限不存在的情形，並視覺化 ε-δ 定義。',
    objectives: ['用數值與圖形估計左右極限', '區分可移除、跳躍、無窮與振盪', '理解 ε-δ 定義中 ε 與 δ 的關係'],
    howTo: ['選擇一個經典案例，或自行輸入函數與逼近點 a。', '拖動 δ 滑桿或按「播放」，觀察兩側的點如何逼近 x = a。', '比較左右兩張數值表格。', '開啟「ε-δ 視覺化」，調整 ε，觀察系統找到的 δ。'],
    principle: ['極限只看 x ≠ a 時的行為，與 f(a) 無關（空心點表示極限值，實心點表示函數值）。', '左右極限都存在且相等時，雙側極限才存在。', '數值估計使用 10⁻³ 到 10⁻⁹ 的取樣，屬於啟發式判斷，不能取代證明。'],
    tasks: ['選「可移除不連續」，f(1) 是多少？極限是多少？', '選「跳躍不連續」，比較左右兩張表格。', '選「振盪」，把 δ 調到很小。數值穩定下來了嗎？', '選「sin(x)/x」並開啟 ε-δ，把 ε 調小，δ 如何變化？'],
    questions: [
      { q: '為什麼 sin(1/x) 在 0 的極限不存在？', a: '在任何靠近 0 的區間內，函數值都在 −1 與 1 之間無限次振盪，不會趨近單一值。' },
      { q: 'ε 變小時，δ 通常會怎樣？', a: '通常也要變小：要求函數值更接近 L，就必須讓 x 更接近 a。' },
    ],
    relatedLessons: ['m03-intuition', 'm03-laws', 'm03-continuity'],
  },
  {
    id: 'derivative', number: 4, title: '微分實驗室', titleEn: 'Derivative Lab',
    summary: '拖曳切點、縮小 h，親眼看割線變成切線；同步比較函數、導函數與二階導數。',
    objectives: ['理解導數是割線斜率的極限', '從圖形判斷導數的正負與大小', '比較 f、f′、f″ 的關係'],
    howTo: ['拖曳曲線上的圓點改變切點 x₀。', '縮小 h（或按「播放」），觀察割線斜率如何逼近切線斜率。', '勾選 h 取負值，從左側逼近。', '開啟導函數與二階導數曲線。'],
    principle: ['差商 [f(x₀+h) − f(x₀)] / h 是割線斜率。', 'h → 0 的極限就是 f′(x₀)，即切線斜率。', '導函數與二階導數曲線以中央差分數值計算。左右差商不一致時提示可能不可微。'],
    tasks: ['f(x) = x²、x₀ = 1，把 h 從 1 縮小到 0.001，記錄差商。', '開啟 f′(x)，f 遞增處 f′ 的正負號是什麼？', '輸入 abs(x)，把 x₀ 移到 0，發生什麼事？', '輸入 x^3-3x，找出切線水平的位置，對照 f′ 的零點。'],
    questions: [
      { q: 'x² 在 x₀ = 1 的差商為什麼等於 2 + h？', a: '[(1+h)² − 1]/h = (2h + h²)/h = 2 + h。h → 0 時趨近 2。' },
      { q: '|x| 在 0 為什麼不可微？', a: '右側差商恆為 1、左側恆為 −1，兩者不相等，極限不存在。' },
    ],
    relatedLessons: ['m04-definition', 'm04-rules', 'm04-chain'],
  },
]

/** 尚未完成的實驗室（明確標示，不提供假按鈕）。 */
export const PLANNED_LABS = [
  { number: 2, title: '單位圓與三角函數', phase: 2 },
  { number: 5, title: '微分法則視覺化', phase: 2 },
  { number: 6, title: '最佳化實驗室（含 Newton / Gradient Descent）', phase: 2 },
  { number: 7, title: '積分與黎曼和', phase: 2 },
  { number: 8, title: '微積分基本定理', phase: 2 },
  { number: 9, title: '旋轉體體積', phase: 2 },
  { number: 10, title: '數列與級數', phase: 3 },
  { number: 11, title: '泰勒級數', phase: 3 },
  { number: 12, title: '多變數微積分（3D）', phase: 3 },
  { number: 13, title: '微分方程', phase: 3 },
  { number: 14, title: '物理運動', phase: 4 },
  { number: 15, title: '金融數學', phase: 4 },
]
