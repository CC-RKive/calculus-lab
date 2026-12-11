import type { ModuleInfo } from '../../types/content'

export const STAGES = [
  { id: 1, title: 'Stage 1｜微積分先備知識', titleEn: 'Precalculus' },
  { id: 2, title: 'Stage 2｜單變數微積分', titleEn: 'Calculus I' },
  { id: 3, title: 'Stage 3｜進階微積分', titleEn: 'Calculus II' },
  { id: 4, title: 'Stage 4｜多變數微積分與應用', titleEn: 'Calculus III & Applications' },
] as const

export const MODULES: ModuleInfo[] = [
  {
    id: 'm01', stage: 1, number: 1, title: '代數、函數與圖形', titleEn: 'Algebra, Functions & Graphs',
    summary: '函數是微積分的主角。先學會讀懂函數、定義域與圖形變換。',
    topics: ['實數與基本代數', '分數與指數運算', '方程式與不等式', '因式分解與多項式', '函數定義', '定義域與值域', '一次與二次函數', '有理函數', '函數合成', '反函數', '圖形平移、伸縮與對稱'],
    prerequisites: [], status: 'partial',
  },
  {
    id: 'm02', stage: 1, number: 2, title: '三角函數、指數與對數', titleEn: 'Trigonometry, Exponentials & Logarithms',
    summary: '描述週期、成長與衰減的三大函數家族，以及自然常數 e。',
    topics: ['角度與弧度', '單位圓', 'sin、cos、tan', '三角函數圖形', '三角恆等式', '指數函數', '對數函數', '自然常數 e', '自然對數 ln', '指數成長與衰減'],
    prerequisites: ['m01'], status: 'partial',
  },
  {
    id: 'm03', stage: 2, number: 3, title: '極限與連續', titleEn: 'Limits & Continuity',
    summary: '「無限接近」的精確語言，是導數與積分的地基。',
    topics: ['極限的數學直覺', '左極限與右極限', '極限運算法則', '無窮極限', '無窮遠處的極限', '夾擠定理', '連續函數', '不連續類型', '介值定理', 'epsilon-delta 嚴格定義'],
    prerequisites: ['m01', 'm02'], status: 'partial',
  },
  {
    id: 'm04', stage: 2, number: 4, title: '微分', titleEn: 'Differentiation',
    summary: '從割線到切線：瞬間變化率與各種微分法則。',
    topics: ['平均與瞬間變化率', '割線與切線', '導數的極限定義', '冪次法則', '乘法法則', '商法則', '鏈鎖律', '三角函數微分', '指數與對數微分', '隱函數微分', '高階導數'],
    prerequisites: ['m03'], status: 'partial',
  },
  {
    id: 'm05', stage: 2, number: 5, title: '微分的應用', titleEn: 'Applications of Derivatives',
    summary: '速度、極值、最佳化、相關變化率與牛頓法。',
    topics: ['位移、速度與加速度', '遞增與遞減', '臨界點與極值', '凹向與反曲點', 'Rolle 定理與平均值定理', '最佳化問題', '相關變化率', "L'Hôpital 法則", "Newton's Method"],
    prerequisites: ['m04'], status: 'planned', plannedPhase: 2,
  },
  {
    id: 'm06', stage: 2, number: 6, title: '積分與微積分基本定理', titleEn: 'Integrals & the Fundamental Theorem',
    summary: '面積、累積量與黎曼和，以及微分與積分的互逆關係。',
    topics: ['面積與累積量', '黎曼和', '定積分', '不定積分與反導函數', '積分常數', '微積分基本定理', '變數代換積分法'],
    prerequisites: ['m04'], status: 'planned', plannedPhase: 2,
  },
  {
    id: 'm07', stage: 2, number: 7, title: '積分技巧與應用', titleEn: 'Integration Techniques & Applications',
    summary: '分部積分、三角代換、部分分式、體積、弧長與數值積分。',
    topics: ['分部積分', '三角函數積分與代換', '部分分式', '瑕積分', '曲線間面積', '旋轉體體積（Disk / Washer / Shell）', '弧長', '功與平均值', '數值積分', '機率密度函數入門'],
    prerequisites: ['m06'], status: 'planned', plannedPhase: 2,
  },
  {
    id: 'm08', stage: 3, number: 8, title: '數列與無窮級數', titleEn: 'Sequences & Series',
    summary: '無限多項相加何時有意義？各種收斂判別法。',
    topics: ['數列', '收斂與發散', '等比級數與 p-series', '積分與比較判別法', '比值與根值判別法', '交錯級數', '絕對與條件收斂', '冪級數'],
    prerequisites: ['m06'], status: 'planned', plannedPhase: 3,
  },
  {
    id: 'm09', stage: 3, number: 9, title: '泰勒級數與函數近似', titleEn: 'Taylor Series & Approximation',
    summary: '用多項式逼近函數——電腦計算 sin(x) 的秘密。',
    topics: ['Taylor Polynomial', 'Taylor 與 Maclaurin Series', '收斂半徑與區間', '誤差估計', '常見函數展開', '電腦如何近似數學函數'],
    prerequisites: ['m08'], status: 'planned', plannedPhase: 3,
  },
  {
    id: 'm10', stage: 3, number: 10, title: '參數方程式與極座標', titleEn: 'Parametric Equations & Polar Coordinates',
    summary: '用時間描述曲線，以及以角度與距離描述平面。',
    topics: ['參數曲線', '參數曲線微分與弧長', '極座標與圖形', '極座標面積'],
    prerequisites: ['m06', 'm02'], status: 'planned', plannedPhase: 3,
  },
  {
    id: 'm11', stage: 4, number: 11, title: '多變數微積分', titleEn: 'Multivariable Calculus',
    summary: '偏微分、梯度、多重積分與向量微積分三大定理。',
    topics: ['向量與三維空間', '多變數函數與等高線', '偏微分與全微分', '多變數鏈鎖律', '方向導數與梯度', 'Jacobian 與 Hessian', '多變數最佳化與鞍點', 'Lagrange Multipliers', '二重與三重積分', '向量場、線積分與曲面積分', "Green's / Stokes' / Divergence Theorem"],
    prerequisites: ['m07', 'm09'], extraPrerequisites: ['Jacobian / Hessian 與座標變換需要線性代數（矩陣、行列式）基礎'],
    status: 'planned', plannedPhase: 3,
  },
  {
    id: 'm12', stage: 4, number: 12, title: '微分方程與跨領域應用', titleEn: 'Differential Equations & Applications',
    summary: '描述變化的方程式，以及 AI、金融與物理中的微積分。',
    topics: ['可分離變數與一階線性 ODE', '斜率場', 'Euler Method', 'Gradient Descent 與 Loss Function', 'Backpropagation', '機率密度與累積分布', '選擇權 Greeks', 'Black-Scholes 的數學背景', '工程與物理應用'],
    prerequisites: ['m11'],
    extraPrerequisites: ['Backpropagation：線性代數', '機率密度與 CDF：機率論', 'Black-Scholes：機率論、隨機過程與隨機微積分（超出本課程範圍，僅介紹微積分部分）'],
    status: 'planned', plannedPhase: 4,
  },
]

export const moduleById = (id: string) => MODULES.find((m) => m.id === id)
