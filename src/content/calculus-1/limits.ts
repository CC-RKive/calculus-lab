import type { Lesson } from '../../types/content'

const r = String.raw

export const limitLessons: Lesson[] = [
  {
    id: 'm03-intuition', moduleId: 'm03', order: 1,
    title: '極限的直覺與單側極限', titleEn: 'Intuition of Limits & One-Sided Limits', minutes: 20,
    objectives: ['用數值表格與圖形估計極限', '區分左極限、右極限與雙側極限', '理解「極限與函數在該點的值無關」'],
    why: r`汽車儀表板顯示的「瞬間速度」是什麼？速度是「距離 ÷ 時間」，但在「一瞬間」時間差為 0，不能除以 0。微積分的解法是：看時間差 **越來越小** 時，平均速度 **越來越接近** 哪個數。這個「接近」的精確概念就是極限。`,
    intuition: [
      r`$\lim_{x\to a}f(x)=L$ 的意思是：只要 $x$ 夠接近 $a$（但 **不等於** $a$），$f(x)$ 就可以任意接近 $L$。`,
      r`考慮 $f(x)=\frac{x^2-1}{x-1}$。$x=1$ 時分母為 0，函數沒有定義；但 $x=0.9,\ 0.99,\ 0.999$ 時值為 $1.9,\ 1.99,\ 1.999$，從右邊逼近也得到 $2.1,\ 2.01,\ 2.001$。所以極限是 2——即使 $f(1)$ 不存在。`,
      r`**左極限** $\lim_{x\to a^-}$ 只看 $x<a$；**右極限** $\lim_{x\to a^+}$ 只看 $x>a$。雙側極限存在 ⇔ 左右極限都存在且相等。`,
      r`極限不存在的三種典型：左右不等（跳躍）、趨向無窮大、無限振盪（如 $\sin\frac1x$）。`,
    ],
    predict: {
      question: r`$f(x)=\frac{|x|}{x}$。當 $x\to0$ 時極限是多少？`,
      options: ['0', '1', '不存在'],
      answer: 2,
      reveal: r`$x>0$ 時 $f(x)=1$，$x<0$ 時 $f(x)=-1$。右極限 1、左極限 −1，不相等，所以雙側極限不存在。在極限實驗室中選擇「跳躍不連續」親自驗證。`,
    },
    lab: { id: 'limit', preset: { fn: '(x^2-1)/(x-1)', a: 1 }, caption: '拖動逼近距離滑桿，觀察左右兩側函數值表格。' },
    definition: {
      statement: r`設 $f$ 在 $a$ 附近有定義（$a$ 本身可以除外）。若當 $x$ 從兩側趨近 $a$ 時，$f(x)$ 趨近唯一實數 $L$，記作 $\lim_{x\to a}f(x)=L$。`,
      math: [r`\lim_{x\to a}f(x)=L \iff \lim_{x\to a^-}f(x)=\lim_{x\to a^+}f(x)=L`],
      conditions: ['極限只關心 a 附近的行為，與 f(a) 是否存在或等於多少無關。', '本課為直覺定義；嚴格的 ε-δ 定義在「極限運算法則」課程介紹。'],
      exceptions: ['數值表格只能「估計」極限，不能證明。例如 sin(π/x) 在 x = 0.1, 0.01, 0.001… 時全為 0，但極限不存在。'],
    },
    examples: [
      {
        level: '基礎', problem: r`用數值估計 $\lim_{x\to2}(3x-1)$。`, strategy: '多項式在任何點都「行為良好」，可以先試直接代入，再用數值確認。',
        steps: [r`$x=1.99$：$4.97$；$x=2.01$：$5.03$；$x=1.999$：$4.997$。`, r`兩側都趨近 5。`],
        answer: '5', check: r`直接代入 $3(2)-1=5$ 與數值一致（多項式連續，下一課會說明為何可以代入）。`, mistakes: [],
      },
      {
        level: '標準', problem: r`求 $\lim_{x\to3}\dfrac{x^2-9}{x-3}$。`, strategy: '直接代入得 0/0（未定型），先因式分解消去造成問題的因子。',
        steps: [r`代入得 $\frac00$，不能下結論。`, r`$\frac{x^2-9}{x-3}=\frac{(x-3)(x+3)}{x-3}=x+3\quad(x\ne3)$。`, r`極限只看 $x\ne3$，所以 $\lim_{x\to3}(x+3)=6$。`],
        answer: '6', check: r`$x=3.001$：$\frac{9.006001-9}{0.001}=6.001$ ✓`, mistakes: ['看到 0/0 就說極限不存在。0/0 代表「需要進一步分析」。'],
      },
      {
        level: '進階', problem: r`設 $f(x)=\begin{cases}x^2, & x<1\\ 2x+c, & x\ge1\end{cases}$。求 $c$ 使 $\lim_{x\to1}f(x)$ 存在。`,
        strategy: '雙側極限存在 ⇔ 左右極限相等。',
        steps: [r`左極限：$\lim_{x\to1^-}x^2=1$。`, r`右極限：$\lim_{x\to1^+}(2x+c)=2+c$。`, r`令 $1=2+c$，得 $c=-1$。`],
        answer: r`$c=-1$`, check: r`$c=-1$ 時右側為 $2x-1$，$x=1.001$ 得 $1.002$，左側 $0.999^2\approx0.998$，都趨近 1 ✓`, mistakes: ['只算其中一側。'],
      },
    ],
    misconceptions: [
      { myth: '極限就是把 a 代進去。', truth: '代入只對連續函數有效；極限描述的是 a 附近的趨勢。' },
      { myth: '極限存在，函數在該點就一定有定義。', truth: '(x²−1)/(x−1) 在 x = 1 沒有定義，但極限為 2。' },
      { myth: '0/0 代表極限不存在。', truth: '0/0 是未定型，極限可能存在也可能不存在。' },
      { myth: '數值表格算出的結果就是證明。', truth: '數值只是證據；嚴格結論需要代數或 ε-δ 論證。' },
    ],
    further: [
      { resourceId: '3b1b-essence', purpose: 'intuition', note: '第 7 集：Limits, L\'Hôpital\'s rule, and epsilon delta definitions。' },
      { resourceId: 'openstax-calc1', purpose: 'complete', note: '2.2 The Limit of a Function。' },
      { resourceId: 'pauls-notes', purpose: 'practice', note: 'Calculus I → Limits → One-Sided Limits 練習題。' },
    ],
  },
  {
    id: 'm03-laws', moduleId: 'm03', order: 2,
    title: '極限運算法則、夾擠定理與無窮極限', titleEn: 'Limit Laws, Squeeze Theorem & Infinite Limits', minutes: 24,
    objectives: ['運用極限運算法則計算極限', '處理 0/0 型：因式分解與有理化', '用夾擠定理證明 sin x / x → 1', '判斷無窮極限與無窮遠處的極限'],
    why: r`每次都用表格估計太慢，也不夠嚴謹。極限運算法則讓我們把複雜的極限拆成簡單的部分；而夾擠定理證明的 $\lim_{x\to0}\frac{\sin x}{x}=1$，正是之後推導 $(\sin x)'=\cos x$ 的關鍵。`,
    intuition: [
      r`若 $\lim f=L$、$\lim g=M$ 都存在，則和、差、積、商（$M\ne0$）的極限就是極限的和、差、積、商。`,
      r`**夾擠定理**：如果 $f$ 被兩個函數夾住，而上下兩個函數都趨近同一個 $L$，$f$ 無處可逃，只能也趨近 $L$。`,
      r`**無窮極限** $\lim_{x\to a}f(x)=\infty$ 表示 $f$ 無限增大——這是「不存在」的一種特殊描述方式，$\infty$ 不是實數。`,
      r`**無窮遠處的極限** $\lim_{x\to\infty}f(x)$ 描述長期趨勢，例如 $\lim_{x\to\infty}\frac1x=0$，對應水平漸近線。`,
    ],
    predict: {
      question: r`$x^2\sin\frac1x$ 在 $x\to0$ 時，$\sin\frac1x$ 劇烈振盪。你預測整個式子的極限是？`,
      options: ['不存在，因為 sin(1/x) 振盪', '0', '1'],
      answer: 1,
      reveal: r`$-x^2\le x^2\sin\frac1x\le x^2$，上下兩邊都趨近 0，由夾擠定理極限為 0。振盪被 $x^2$「壓扁」了。`,
    },
    lab: { id: 'limit', preset: { fn: 'x^2*sin(1/x)', a: 0 }, caption: '比較 sin(1/x) 與 x²·sin(1/x) 在 0 附近的行為。' },
    definition: {
      statement: r`**夾擠定理**：若在 $a$ 附近（$a$ 可除外）有 $g(x)\le f(x)\le h(x)$，且 $\lim_{x\to a}g(x)=\lim_{x\to a}h(x)=L$，則 $\lim_{x\to a}f(x)=L$。**ε-δ 定義**：$\lim_{x\to a}f(x)=L$ 指對任意 $\varepsilon>0$，存在 $\delta>0$，使得 $0<|x-a|<\delta \Rightarrow |f(x)-L|<\varepsilon$。`,
      math: [r`\lim(f\pm g)=L\pm M,\quad \lim(fg)=LM,\quad \lim\frac fg=\frac LM\ (M\ne0)`, r`\lim_{x\to0}\frac{\sin x}{x}=1`, r`\forall\varepsilon>0\ \exists\delta>0:\ 0<|x-a|<\delta\Rightarrow|f(x)-L|<\varepsilon`],
      conditions: ['運算法則要求各別極限「存在且有限」。'],
      exceptions: [r`$\lim(f+g)$ 存在不代表 $\lim f$、$\lim g$ 各自存在（例如 $f=\sin\frac1x$, $g=-\sin\frac1x$）。`],
    },
    derivation: {
      title: r`為什麼 $\lim_{x\to0}\frac{\sin x}{x}=1$？（幾何＋夾擠）`,
      steps: [
        { math: r`0<x<\tfrac{\pi}{2}`, what: '先考慮 x 從右側趨近 0，在單位圓上畫角 x。', why: '幾何論證需要正的角度；左側稍後用對稱性處理。' },
        { math: r`\tfrac12\sin x \;\le\; \tfrac12 x \;\le\; \tfrac12\tan x`, what: '比較三個面積：內接三角形 ≤ 扇形 ≤ 外切三角形。', why: '三角形面積 = ½·1·sin x；扇形面積 = ½·r²·θ = ½x；外切三角形高為 tan x。', pitfall: '扇形面積公式 ½r²θ 只在弧度下成立。' },
        { math: r`1 \;\le\; \frac{x}{\sin x} \;\le\; \frac{1}{\cos x}`, what: '全部除以 ½ sin x（為正）。', why: '除以正數不改變不等號方向。' },
        { math: r`\cos x \;\le\; \frac{\sin x}{x} \;\le\; 1`, what: '取倒數，不等號反向。', why: '三者皆為正數，取倒數時不等號方向反轉。', pitfall: '忘記反轉不等號。' },
        { math: r`\lim_{x\to0^+}\cos x = 1 = \lim_{x\to0^+}1 \;\Rightarrow\; \lim_{x\to0^+}\frac{\sin x}{x}=1`, what: '套用夾擠定理。', why: 'cos 連續，cos 0 = 1。' },
        { math: r`\frac{\sin(-x)}{-x}=\frac{\sin x}{x}`, what: 'sin x / x 是偶函數，所以左極限等於右極限。', why: 'sin 是奇函數：sin(−x) = −sin x。' },
      ],
    },
    examples: [
      {
        level: '基礎', problem: r`求 $\lim_{x\to2}(x^3-4x+1)$。`, strategy: '多項式可直接用運算法則（等同直接代入）。',
        steps: [r`$2^3-4(2)+1=8-8+1=1$。`], answer: '1', check: '數值：x = 2.001 時約 1.008，x = 1.999 時約 0.992 ✓', mistakes: [],
      },
      {
        level: '標準', problem: r`求 $\lim_{x\to0}\dfrac{\sqrt{x+4}-2}{x}$。`, strategy: '0/0 型含根號 → 分子有理化。',
        steps: [r`乘上 $\frac{\sqrt{x+4}+2}{\sqrt{x+4}+2}$：分子變成 $(x+4)-4=x$。`, r`$\frac{x}{x(\sqrt{x+4}+2)}=\frac{1}{\sqrt{x+4}+2}\ (x\ne0)$。`, r`代入 $x=0$：$\frac{1}{2+2}=\frac14$。`],
        answer: r`$\frac14$`, check: r`$x=0.001$：$\frac{\sqrt{4.001}-2}{0.001}\approx0.24998$ ✓`, mistakes: ['把 √(x+4) 拆成 √x + 2。'],
      },
      {
        level: '進階', problem: r`求 $\lim_{x\to\infty}\dfrac{3x^2-x}{5x^2+2}$ 與 $\lim_{x\to0}\dfrac{\sin 3x}{x}$。`, strategy: '有理函數：分子分母同除最高次；三角：湊出 sin u / u。',
        steps: [r`$\frac{3-\frac1x}{5+\frac{2}{x^2}}\to\frac{3}{5}$。`, r`$\frac{\sin3x}{x}=3\cdot\frac{\sin3x}{3x}$，令 $u=3x\to0$，得 $3\cdot1=3$。`],
        answer: r`$\frac35$；$3$`, check: r`$x=10^4$ 時第一式 $\approx0.59998$；$x=0.001$ 時第二式 $\approx2.999996$ ✓`, mistakes: ['把 sin 3x / x 約分成 sin 3。'],
      },
    ],
    misconceptions: [
      { myth: '∞ 是一個很大的數，可以做運算。', truth: '∞ 描述「無限增大」的行為，∞ − ∞、∞/∞ 都是未定型。' },
      { myth: 'sin x / x → 1 在角度制也成立。', truth: '角度制下極限為 π/180。' },
      { myth: '振盪函數乘上任何東西極限都不存在。', truth: '乘上趨近 0 的有界函數時，夾擠定理可得極限為 0。' },
    ],
    further: [
      { resourceId: '3b1b-essence', purpose: 'intuition', note: '第 7 集的 ε-δ 視覺化。' },
      { resourceId: 'openstax-calc1', purpose: 'complete', note: '2.3 The Limit Laws、2.5 The Precise Definition of a Limit。' },
      { resourceId: 'pauls-notes', purpose: 'practice', note: 'Computing Limits、Limits at Infinity 練習題。' },
    ],
  },
  {
    id: 'm03-continuity', moduleId: 'm03', order: 3,
    title: '連續與不連續、介值定理', titleEn: 'Continuity & the Intermediate Value Theorem', minutes: 20,
    objectives: ['用三個條件判斷函數在一點是否連續', '分類不連續：可移除、跳躍、無窮', '用介值定理證明方程式有解'],
    why: r`電腦求方程式的根（例如二分法）之所以可行，是因為「連續函數從負變正，中間一定穿過 0」——這就是介值定理。連續性也是可微分的必要條件。`,
    intuition: [
      r`直覺上，連續就是「筆不離紙就能畫出圖形」。`,
      r`精確地說，$f$ 在 $a$ 連續需要三件事：① $f(a)$ 有定義 ② $\lim_{x\to a}f(x)$ 存在 ③ 兩者相等。`,
      r`**可移除不連續**：極限存在但 $f(a)$ 不存在或不等於極限（圖上有個洞）。**跳躍**：左右極限都存在但不相等。**無窮**：有垂直漸近線。`,
      r`多項式、有理函數（在定義域內）、$\sin$、$\cos$、$e^x$、$\ln x$（$x>0$）都是連續的，所以求極限時可以直接代入。`,
    ],
    predict: {
      question: r`$f(x)=x^3+x-1$ 在 $x=0$ 時為 −1，$x=1$ 時為 1。$f$ 在 0 與 1 之間一定有零點嗎？`,
      options: ['一定有', '不一定', '一定沒有'],
      answer: 0,
      reveal: r`$f$ 是多項式，處處連續，從 −1 連續變化到 1，必定經過 0（介值定理）。實際零點約在 $x\approx0.6823$。用函數探索器的「顯示零點」驗證。`,
    },
    lab: { id: 'limit', preset: { fn: 'abs(x)/x', a: 0 }, caption: '在案例選單中比較可移除、跳躍、無窮三種不連續。' },
    definition: {
      statement: r`$f$ 在 $a$ 連續 ⇔ $\lim_{x\to a}f(x)=f(a)$。**介值定理 (IVT)**：若 $f$ 在 $[a,b]$ 上連續，且 $N$ 介於 $f(a)$ 與 $f(b)$ 之間，則存在 $c\in[a,b]$ 使 $f(c)=N$。`,
      math: [r`\lim_{x\to a}f(x)=f(a)`, r`f\in C[a,b],\ f(a)<N<f(b)\ \Rightarrow\ \exists c\in(a,b):\ f(c)=N`],
      conditions: ['IVT 的「閉區間上連續」不可省略。'],
      exceptions: ['IVT 只保證存在，不告訴你 c 在哪、有幾個。', r`$\frac1x$ 在 $[-1,1]$ 兩端異號但沒有零點——因為它在 0 不連續。`],
    },
    examples: [
      {
        level: '基礎', problem: r`$f(x)=\frac{x^2-4}{x-2}$ 在 $x=2$ 連續嗎？屬於哪種不連續？`, strategy: '檢查三個條件。',
        steps: [r`$f(2)$ 分母為 0，沒有定義 → 不連續。`, r`$\lim_{x\to2}\frac{(x-2)(x+2)}{x-2}=4$ 存在。`, '極限存在但函數值不存在 → 可移除不連續。'],
        answer: r`不連續；可移除不連續（補定義 $f(2)=4$ 即可變連續）`, check: '圖形為直線 y = x + 2 挖掉點 (2, 4) ✓', mistakes: [],
      },
      {
        level: '標準', problem: r`求 $k$ 使 $f(x)=\begin{cases}kx+1,& x\le2\\ x^2-k,& x>2\end{cases}$ 處處連續。`, strategy: '兩段各自是多項式，只需檢查接點 x = 2。',
        steps: [r`$f(2)=2k+1$，左極限 $2k+1$。`, r`右極限 $4-k$。`, r`$2k+1=4-k\Rightarrow k=1$。`],
        answer: r`$k=1$`, check: r`$k=1$：左段在 2 為 3，右段 $4-1=3$ ✓`, mistakes: [],
      },
      {
        level: '進階', problem: r`證明方程式 $\cos x = x$ 在 $(0,\frac{\pi}{2})$ 有解。`, strategy: '令 g(x) = cos x − x，用 IVT。',
        steps: [r`$g$ 是連續函數的差，在 $[0,\frac{\pi}{2}]$ 連續。`, r`$g(0)=1>0$，$g(\frac{\pi}{2})=-\frac{\pi}{2}<0$。`, r`0 介於兩者之間，由 IVT 存在 $c\in(0,\frac\pi2)$ 使 $g(c)=0$，即 $\cos c=c$。`],
        answer: r`得證（數值上 $c\approx0.7391$）`, check: r`$\cos(0.7391)\approx0.7391$ ✓`, mistakes: ['沒有先說明連續性就套用 IVT。'],
      },
    ],
    misconceptions: [
      { myth: '連續就一定可微。', truth: '|x| 在 0 連續但不可微（尖點）。反過來，可微一定連續。' },
      { myth: '兩端異號就一定有根。', truth: '必須在閉區間上連續，1/x 是反例。' },
      { myth: '有定義就連續。', truth: '還需要極限存在且等於函數值。' },
    ],
    further: [
      { resourceId: '3b1b-essence', purpose: 'intuition', note: '搭配極限一集複習。' },
      { resourceId: 'openstax-calc1', purpose: 'complete', note: '2.4 Continuity。' },
      { resourceId: 'pauls-notes', purpose: 'practice', note: 'Continuity 練習題。' },
    ],
  },
]
