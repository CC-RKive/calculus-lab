import type { Lesson } from '../../types/content'

const r = String.raw

export const derivativeLessons: Lesson[] = [
  {
    id: 'm04-definition', moduleId: 'm04', order: 1,
    title: '導數的定義：從割線到切線', titleEn: 'The Derivative: From Secant to Tangent', minutes: 24,
    objectives: ['計算平均變化率（割線斜率）', '用極限定義計算導數', '解釋導數的幾何意義（切線斜率）與物理意義（瞬間速度）', '理解可微與連續的關係'],
    why: r`AI 模型訓練時要知道「把某個參數調大一點，損失會增加還是減少、變化多快」；物理要知道某一瞬間的速度；金融要知道價格變動 1 元時選擇權價值變動多少（Delta）。這些都是同一個問題：**瞬間變化率**——也就是導數。`,
    intuition: [
      r`**平均變化率**：從 $x$ 到 $x+h$，函數值改變 $f(x+h)-f(x)$，除以 $h$ 得到割線斜率。`,
      r`讓 $h$ 越來越小，割線的兩個交點越來越靠近，割線逐漸轉成在該點「剛好貼著」曲線的 **切線**。`,
      r`所以 $f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h}$：這是一個 0/0 型極限，正是上一個模組學的技巧派上用場的地方。`,
      r`把 $f'(x)$ 對每個 $x$ 算出來，就得到一個新函數——**導函數**。$f'$ 為正的地方 $f$ 遞增，為負的地方 $f$ 遞減。`,
    ],
    predict: {
      question: r`在微分實驗室中，$f(x)=x^2$、$x_0=1$。當 $h$ 從 1 縮小到 0.001，割線斜率會如何變化？`,
      options: ['保持 3 不變', '從 3 逐漸逼近 2', '從 3 逐漸逼近 0'],
      answer: 1,
      reveal: r`差商 $\frac{(1+h)^2-1}{h}=2+h$。$h=1$ 時為 3，$h=0.1$ 時為 2.1，$h=0.001$ 時為 2.001，逼近 $f'(1)=2$。`,
    },
    lab: { id: 'derivative', preset: { fn: 'x^2', x0: 1 }, caption: '按「播放」觀察割線轉為切線；開啟「導函數」比較兩張圖。' },
    definition: {
      statement: r`若極限存在，函數 $f$ 在 $x$ 的 **導數** 定義為 $f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h}$。此時稱 $f$ 在 $x$ **可微**。在點 $(a,f(a))$ 的切線方程式為 $y=f(a)+f'(a)(x-a)$。`,
      math: [r`f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h}`, r`\frac{dy}{dx},\quad \frac{d}{dx}f(x),\quad f'(x),\quad \dot{y}\ \text{（皆表示導數）}`, r`y-f(a)=f'(a)(x-a)`],
      conditions: ['可微 ⇒ 連續；連續 ⇏ 可微。'],
      exceptions: ['尖點（|x| 在 0）、垂直切線（∛x 在 0）、不連續點都不可微。'],
    },
    derivation: {
      title: r`用定義推導 $\frac{d}{dx}x^2=2x$`,
      steps: [
        { math: r`f'(x)=\lim_{h\to0}\frac{(x+h)^2-x^2}{h}`, what: '代入導數定義。', why: '定義就是差商的極限。' },
        { math: r`=\lim_{h\to0}\frac{x^2+2xh+h^2-x^2}{h}`, what: '展開 (x+h)²。', why: '完全平方公式 (a+b)² = a² + 2ab + b²。', pitfall: '寫成 x² + h²，漏掉交叉項 2xh。' },
        { math: r`=\lim_{h\to0}\frac{2xh+h^2}{h}`, what: 'x² 互相抵消。', why: '這一步必定發生：分子在 h = 0 時為 0。' },
        { math: r`=\lim_{h\to0}(2x+h)`, what: '約去 h。', why: '極限只考慮 h ≠ 0，所以可以約分。', pitfall: '以為「h = 0 不能約分」——極限中 h 只是趨近 0。' },
        { math: r`=2x`, what: '令 h → 0。', why: '2x + h 是 h 的多項式，連續，可直接代入。' },
      ],
    },
    examples: [
      {
        level: '基礎', problem: r`$f(x)=x^2$，求從 $x=1$ 到 $x=3$ 的平均變化率，以及 $f'(2)$。`, strategy: '平均變化率 = 割線斜率；f\'(x) = 2x。',
        steps: [r`平均變化率 $=\frac{f(3)-f(1)}{3-1}=\frac{9-1}{2}=4$。`, r`$f'(2)=2\cdot2=4$。`],
        answer: '平均變化率 4；f\'(2) = 4', check: '在微分實驗室設 x₀ = 2，切線斜率顯示 4 ✓（巧合嗎？這是平均值定理的一個例子，Module 05 會學到。）', mistakes: [],
      },
      {
        level: '標準', problem: r`用定義求 $f(x)=\frac1x$ 的導數。`, strategy: '代入定義，通分後約去 h。',
        steps: [r`$\frac{\frac{1}{x+h}-\frac1x}{h}=\frac{\frac{x-(x+h)}{x(x+h)}}{h}=\frac{-h}{h\,x(x+h)}=\frac{-1}{x(x+h)}$。`, r`$h\to0$：$f'(x)=-\frac{1}{x^2}\ (x\ne0)$。`],
        answer: r`$f'(x)=-\dfrac{1}{x^2}$`, check: r`數值：$\frac{1/1.001-1}{0.001}\approx-0.999$，而 $-1/1^2=-1$ ✓`, mistakes: ['通分時符號出錯：x − (x + h) = −h。'],
      },
      {
        level: '進階', problem: r`求 $f(x)=\sqrt{x}$ 在 $x=4$ 的切線方程式，並用它估計 $\sqrt{4.1}$。`, strategy: '用定義（有理化）求 f\'(x)，再寫切線；切線是曲線在該點附近的最佳線性近似。',
        steps: [r`$\frac{\sqrt{x+h}-\sqrt x}{h}\cdot\frac{\sqrt{x+h}+\sqrt x}{\sqrt{x+h}+\sqrt x}=\frac{1}{\sqrt{x+h}+\sqrt x}\to\frac{1}{2\sqrt x}$。`, r`$f'(4)=\frac14$，$f(4)=2$。切線：$y=2+\frac14(x-4)$。`, r`$\sqrt{4.1}\approx2+\frac14(0.1)=2.025$。`],
        answer: r`$y=\frac14x+1$；$\sqrt{4.1}\approx2.025$`, check: r`實際值 $\sqrt{4.1}\approx2.02485$，誤差約 0.00015 ✓`, mistakes: [],
        alternative: '學完冪次法則後：(x^{1/2})\' = ½x^{−1/2}，結果相同。',
      },
    ],
    misconceptions: [
      { myth: '導數就是割線斜率。', truth: '導數是割線斜率在 h → 0 時的極限。' },
      { myth: '連續就可微。', truth: '|x| 在 0 連續但左右差商分別為 −1 與 1，不可微。' },
      { myth: '切線只碰曲線一次。', truth: '切線可能在其他地方再與曲線相交，例如 y = x³ 在 x = 1 的切線。' },
      { myth: '用 h = 0.0001 算出的差商就是導數。', truth: '那只是近似值；h 太小時電腦還會出現捨入誤差。' },
    ],
    further: [
      { resourceId: '3b1b-essence', purpose: 'intuition', note: '第 2 集：The paradox of the derivative。' },
      { resourceId: 'openstax-calc1', purpose: 'complete', note: '3.1 Defining the Derivative、3.2 The Derivative as a Function。' },
      { resourceId: 'pauls-notes', purpose: 'practice', note: 'The Definition of the Derivative 練習題。' },
    ],
  },
  {
    id: 'm04-rules', moduleId: 'm04', order: 2,
    title: '微分法則：冪次、乘法與商法則', titleEn: 'Power, Product & Quotient Rules', minutes: 22,
    objectives: ['熟練冪次法則、常數倍與加法法則', '使用乘法法則與商法則', '理解乘法法則的幾何意義'],
    why: r`每次都用極限定義微分太費工。就像學會乘法表後不需要每次都用加法，微分法則讓我們幾秒鐘算出導數，把力氣留給理解與應用。`,
    intuition: [
      r`**冪次法則**：$(x^n)'=nx^{n-1}$。對 $x^2$ 得 $2x$、$x^3$ 得 $3x^2$，與定義推導一致。`,
      r`**線性**：$(cf)'=cf'$、$(f+g)'=f'+g'$——微分可以「逐項」做。`,
      r`**乘法法則** 的幾何圖像：把 $f\cdot g$ 想成長方形面積。邊長各增加 $df$ 與 $dg$ 時，面積增加約 $f\,dg+g\,df$（角落的 $df\,dg$ 太小可忽略）。所以 $(fg)'=f'g+fg'$，**不是** $f'g'$。`,
      r`**商法則**：$\left(\frac fg\right)'=\frac{f'g-fg'}{g^2}$。口訣：「下乘上微 減 上乘下微，除以下平方」。`,
    ],
    predict: {
      question: r`$(x^2\cdot x^3)'$ 等於 $(x^2)'\cdot(x^3)'=2x\cdot3x^2=6x^3$ 嗎？`,
      options: ['等於', '不等於，正確答案是 5x⁴'],
      answer: 1,
      reveal: r`$x^2\cdot x^3=x^5$，導數 $5x^4$。用乘法法則：$2x\cdot x^3+x^2\cdot3x^2=2x^4+3x^4=5x^4$ ✓。「導數的乘積」不是「乘積的導數」。`,
    },
    lab: { id: 'derivative', preset: { fn: 'x^3-3x', x0: 1 }, caption: '開啟導函數，觀察 f\' = 0 的位置對應 f 的水平切線。' },
    definition: {
      statement: '設 f、g 可微，c 為常數。',
      math: [r`\frac{d}{dx}c=0,\qquad \frac{d}{dx}x^n=nx^{n-1}\ (n\in\mathbb{R})`, r`(cf)'=cf',\qquad (f\pm g)'=f'\pm g'`, r`(fg)'=f'g+fg'`, r`\left(\frac{f}{g}\right)'=\frac{f'g-fg'}{g^2}\quad(g\ne0)`],
      conditions: [r`冪次法則對任意實數 $n$ 成立（在 $x^n$ 有定義且可微的範圍內）。`],
      exceptions: [r`$\frac{d}{dx}2^x\ne x\cdot2^{x-1}$：冪次法則適用於「變數的常數次方」，不適用於「常數的變數次方」。`],
    },
    derivation: {
      title: '用定義推導乘法法則',
      steps: [
        { math: r`(fg)'=\lim_{h\to0}\frac{f(x+h)g(x+h)-f(x)g(x)}{h}`, what: '代入導數定義。', why: '從定義出發。' },
        { math: r`=\lim_{h\to0}\frac{f(x+h)g(x+h)-f(x)g(x+h)+f(x)g(x+h)-f(x)g(x)}{h}`, what: '加一項、減一項 f(x)g(x+h)。', why: '加減同一項不改變值，卻能把式子拆成兩個差商。', pitfall: '這是整個證明的關鍵技巧，第一次看到不直覺是正常的。' },
        { math: r`=\lim_{h\to0}\left[\frac{f(x+h)-f(x)}{h}\,g(x+h)+f(x)\,\frac{g(x+h)-g(x)}{h}\right]`, what: '分組提出公因式。', why: '代數重組。' },
        { math: r`=f'(x)g(x)+f(x)g'(x)`, what: '套用極限運算法則。', why: 'g 可微 ⇒ g 連續 ⇒ g(x+h) → g(x)。', pitfall: '這裡用到了「可微必連續」。' },
      ],
    },
    examples: [
      {
        level: '基礎', problem: r`求 $\frac{d}{dx}\left(4x^3-5x+\frac{2}{x}+\sqrt{x}\right)$。`, strategy: '先改寫成冪次形式再逐項微分。',
        steps: [r`改寫：$4x^3-5x+2x^{-1}+x^{1/2}$。`, r`逐項：$12x^2-5-2x^{-2}+\frac12x^{-1/2}$。`],
        answer: r`$12x^2-5-\dfrac{2}{x^2}+\dfrac{1}{2\sqrt x}$`, check: '在 x = 1 數值差商約 12 − 5 − 2 + 0.5 = 5.5 ✓', mistakes: ['(2/x)\' 寫成 2/1：應先改寫成 2x⁻¹。'],
      },
      {
        level: '標準', problem: r`求 $\frac{d}{dx}\left[(x^2+1)(3x-2)\right]$。`, strategy: '乘法法則（也可先展開比對）。',
        steps: [r`$f=x^2+1,\ f'=2x$；$g=3x-2,\ g'=3$。`, r`$(fg)'=2x(3x-2)+3(x^2+1)=6x^2-4x+3x^2+3=9x^2-4x+3$。`],
        answer: r`$9x^2-4x+3$`, check: r`展開 $3x^3-2x^2+3x-2$，微分得 $9x^2-4x+3$ ✓`, mistakes: [], alternative: '先展開再用冪次法則。',
      },
      {
        level: '進階', problem: r`求 $\frac{d}{dx}\dfrac{x^2}{x+1}$，並找出水平切線的位置。`, strategy: '商法則；水平切線 ⇔ 導數為 0。',
        steps: [r`$\frac{2x(x+1)-x^2\cdot1}{(x+1)^2}=\frac{x^2+2x}{(x+1)^2}$。`, r`令分子 $x(x+2)=0$：$x=0$ 或 $x=-2$（兩者都使分母不為 0）。`],
        answer: r`$\dfrac{x^2+2x}{(x+1)^2}$；水平切線在 $x=0$ 與 $x=-2$`, check: '在微分實驗室輸入 x^2/(x+1)，於 x₀ = 0、−2 切線為水平 ✓', mistakes: ['商法則分子順序寫反，得到相反號。'],
      },
    ],
    misconceptions: [
      { myth: '(fg)\' = f\'g\'。', truth: '(fg)\' = f\'g + fg\'。' },
      { myth: '(f/g)\' = f\'/g\'。', truth: '需用商法則，分子順序不可交換。' },
      { myth: '常數的導數是它自己。', truth: '常數不隨 x 改變，導數為 0。' },
    ],
    further: [
      { resourceId: '3b1b-essence', purpose: 'intuition', note: '第 3、4 集：Derivative formulas through geometry；Visualizing the chain rule and product rule。' },
      { resourceId: 'openstax-calc1', purpose: 'complete', note: '3.3 Differentiation Rules。' },
      { resourceId: 'pauls-notes', purpose: 'practice', note: 'Product and Quotient Rule 練習題。' },
    ],
  },
  {
    id: 'm04-chain', moduleId: 'm04', order: 3,
    title: '鏈鎖律與三角、指數、對數函數的微分', titleEn: 'Chain Rule; Derivatives of Trig, Exp & Log', minutes: 25,
    objectives: ['背後理解並使用鏈鎖律', '微分 sin、cos、tan、eˣ、ln x', '結合多個法則微分複合函數'],
    why: r`神經網路的 **反向傳播 (Backpropagation)** 本質上就是一層一層套用鏈鎖律。任何「函數裡面套函數」——溫度隨高度變、高度隨時間變——都需要鏈鎖律計算整體變化率。`,
    intuition: [
      r`**齒輪比喻**：若 $u$ 轉得比 $x$ 快 3 倍、$y$ 轉得比 $u$ 快 2 倍，則 $y$ 比 $x$ 快 $2\times3=6$ 倍。變化率沿著鏈條 **相乘**。`,
      r`寫成符號：$y=f(u)$、$u=g(x)$，則 $\frac{dy}{dx}=\frac{dy}{du}\cdot\frac{du}{dx}$。萊布尼茲符號讓它看起來像「約分」（這是記憶法，不是證明）。`,
      r`**外層微分、內層不動，再乘上內層的導數**：$\frac{d}{dx}\sin(x^2)=\cos(x^2)\cdot2x$。`,
      r`$e^x$ 的導數是自己：$(e^x)'=e^x$。$\ln x$ 的導數 $\frac1x$ 可由 $e^{\ln x}=x$ 兩邊微分得出。`,
    ],
    predict: {
      question: r`$\frac{d}{dx}\sin(2x)$ 等於 $\cos(2x)$ 嗎？`,
      options: ['等於', '不等於，應該是 2cos(2x)'],
      answer: 1,
      reveal: r`$\sin(2x)$ 的週期只有 $\pi$，比 $\sin x$ 快兩倍，所以斜率也大兩倍：$2\cos(2x)$。在微分實驗室輸入 sin(2*x)，在 $x_0=0$ 切線斜率為 2。`,
    },
    lab: { id: 'derivative', preset: { fn: 'sin(2*x)', x0: 0 }, caption: '比較 sin(x) 與 sin(2x) 在同一點的切線斜率。' },
    definition: {
      statement: r`**鏈鎖律**：若 $g$ 在 $x$ 可微、$f$ 在 $g(x)$ 可微，則 $(f\circ g)'(x)=f'(g(x))\cdot g'(x)$。`,
      math: [r`\frac{d}{dx}f(g(x))=f'(g(x))\,g'(x)`, r`(\sin x)'=\cos x,\quad (\cos x)'=-\sin x,\quad (\tan x)'=\sec^2x`, r`(e^x)'=e^x,\quad (a^x)'=a^x\ln a,\quad (\ln x)'=\frac1x\ (x>0),\quad (\ln|x|)'=\frac1x`],
      conditions: ['三角函數的微分公式只在弧度制下成立。'],
      exceptions: [],
    },
    derivation: {
      title: r`推導 $(\sin x)'=\cos x$`,
      steps: [
        { math: r`\frac{\sin(x+h)-\sin x}{h}`, what: '寫出差商。', why: '導數定義。' },
        { math: r`=\frac{\sin x\cos h+\cos x\sin h-\sin x}{h}`, what: '和角公式展開 sin(x+h)。', why: 'sin(A+B) = sin A cos B + cos A sin B。' },
        { math: r`=\sin x\cdot\frac{\cos h-1}{h}+\cos x\cdot\frac{\sin h}{h}`, what: '重新分組。', why: '讓 h 只出現在兩個已知極限中。' },
        { math: r`\lim_{h\to0}\frac{\sin h}{h}=1,\qquad \lim_{h\to0}\frac{\cos h-1}{h}=0`, what: '使用兩個基本極限。', why: '第一個由夾擠定理得到（極限課程）；第二個可乘上 (cos h + 1)/(cos h + 1) 化為第一個。', pitfall: '這兩個極限都要求 h 以弧度計。' },
        { math: r`(\sin x)'=\sin x\cdot0+\cos x\cdot1=\cos x`, what: '代入得到結果。', why: '極限運算法則。' },
      ],
    },
    examples: [
      {
        level: '基礎', problem: r`求 $\frac{d}{dx}(x^2+1)^{5}$。`, strategy: '外層 u⁵，內層 u = x² + 1。',
        steps: [r`外層導數 $5u^4$，內層導數 $2x$。`, r`$5(x^2+1)^4\cdot2x=10x(x^2+1)^4$。`],
        answer: r`$10x(x^2+1)^4$`, check: '在 x = 1：10·1·16 = 160；數值差商約 160 ✓', mistakes: ['漏乘內層導數 2x。'],
      },
      {
        level: '標準', problem: r`求 $\frac{d}{dx}e^{\sin x}$ 與 $\frac{d}{dx}\ln(x^2+1)$。`, strategy: '鏈鎖律：(e^u)\' = e^u·u\'；(ln u)\' = u\'/u。',
        steps: [r`$e^{\sin x}\cdot\cos x$。`, r`$\frac{1}{x^2+1}\cdot2x=\frac{2x}{x^2+1}$。`],
        answer: r`$\cos x\,e^{\sin x}$；$\dfrac{2x}{x^2+1}$`, check: r`在 $x=0$：第一式為 1，第二式為 0（$\ln(x^2+1)$ 在 0 有最小值）✓`, mistakes: [],
      },
      {
        level: '進階', problem: r`求 $\frac{d}{dx}\left[x^2\cos(3x)\right]$。`, strategy: '乘法法則，其中 cos(3x) 需要鏈鎖律。',
        steps: [r`$(x^2)'\cos3x+x^2(\cos3x)'$。`, r`$(\cos3x)'=-\sin(3x)\cdot3$。`, r`結果：$2x\cos3x-3x^2\sin3x$。`],
        answer: r`$2x\cos(3x)-3x^2\sin(3x)$`, check: '在 x = π/3：2(π/3)(−1) − 0 ≈ −2.094；數值差商一致 ✓', mistakes: ['(cos 3x)\' 寫成 −sin 3x，漏乘 3。', 'cos 的導數忘記負號。'],
      },
    ],
    misconceptions: [
      { myth: '(sin 2x)\' = cos 2x。', truth: '要乘上內層導數 2：2cos 2x。' },
      { myth: '(eˣ²)\' = eˣ²。', truth: '= 2x·eˣ²。只有指數恰為 x 時導數才是自己。' },
      { myth: '(ln 5x)\' = 1/(5x)。', truth: '= 5/(5x) = 1/x。（ln 5x = ln 5 + ln x）' },
      { myth: 'dy/du · du/dx 的「約分」就是證明。', truth: '那是好用的記憶法；嚴謹證明需要處理 Δu 可能為 0 的情況。' },
    ],
    further: [
      { resourceId: '3b1b-essence', purpose: 'intuition', note: '第 4 集：Visualizing the chain rule and product rule。' },
      { resourceId: 'openstax-calc1', purpose: 'complete', note: '3.5 Derivatives of Trigonometric Functions、3.6 The Chain Rule。' },
      { resourceId: 'pauls-notes', purpose: 'practice', note: 'Chain Rule 練習題（附完整解答）。' },
    ],
  },
]
