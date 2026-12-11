import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, FlaskConical, PenLine, Library, Code2, BrainCircuit, Map, PlayCircle } from 'lucide-react'
import { useProgress } from '../hooks/useProgress'
import { lessonById } from '../content'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

/** 首頁主視覺：沿曲線移動的切線與積分區域（尊重 reduced motion）。 */
function HeroVisual() {
  const reduced = usePrefersReducedMotion()
  const [t, setT] = useState(0.35)
  useEffect(() => {
    if (reduced) return
    let raf = 0
    const start = performance.now()
    const loop = (now: number) => {
      setT(0.5 + 0.4 * Math.sin((now - start) / 2200))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [reduced])
  const W = 520, H = 320
  const f = (x: number) => 0.55 + 0.28 * Math.sin(2.4 * x * Math.PI) * (1 - x * 0.4) + 0.12 * x
  const df = (x: number) => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4
  const X = (x: number) => 30 + x * (W - 60)
  const Y = (y: number) => H - 30 - y * (H - 80)
  const pts = Array.from({ length: 121 }, (_, i) => i / 120)
  const curve = pts.map((x, i) => `${i ? 'L' : 'M'}${X(x)},${Y(f(x))}`).join('')
  const area = `M${X(0.1)},${Y(0)}` + pts.filter((x) => x >= 0.1 && x <= t).map((x) => `L${X(x)},${Y(f(x))}`).join('') + `L${X(t)},${Y(0)}Z`
  const m = df(t) * ((H - 80) / (W - 60))
  const tx = X(t), ty = Y(f(t))
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="動態示意：一條曲線、沿曲線移動的切線，以及曲線下方逐漸累積的面積">
      <defs>
        <linearGradient id="hg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--accent)" stopOpacity=".35" /><stop offset="1" stopColor="var(--accent)" stopOpacity=".02" /></linearGradient>
      </defs>
      <line x1={30} x2={W - 20} y1={Y(0)} y2={Y(0)} stroke="var(--plot-axis)" />
      <line x1={30} x2={30} y1={20} y2={Y(0)} stroke="var(--plot-axis)" />
      <path d={area} fill="url(#hg)" />
      <path d={curve} fill="none" stroke="var(--accent)" strokeWidth={3} className="hero-curve" />
      <line x1={tx - 90} y1={ty + 90 * m} x2={tx + 90} y2={ty - 90 * m} stroke="var(--cyan)" strokeWidth={2.5} />
      <circle cx={tx} cy={ty} r={6} fill="var(--accent-2)" stroke="white" strokeWidth={2} />
      <text x={tx + 10} y={ty - 14} fill="var(--muted)" fontSize={13} fontStyle="italic">f′(x) = 斜率</text>
      <text x={X(0.12)} y={Y(0) - 10} fill="var(--muted)" fontSize={13} fontStyle="italic">∫ f(x) dx</text>
    </svg>
  )
}

const ENTRIES = [
  { to: '/roadmap', icon: Map, title: '學習地圖', desc: '四個階段、十二個模組，從先備數學到多變數微積分。' },
  { to: '/playground', icon: FlaskConical, title: '數學實驗室', desc: '拖曳、調整、播放：用互動圖形建立直覺。' },
  { to: '/practice', icon: PenLine, title: '練習題庫', desc: '分級原創題目，三階段提示與完整詳解。' },
  { to: '/resources', icon: Library, title: '全球教材圖書館', desc: '經查證的優質課程、教科書與社群推薦。' },
  { to: '/python', icon: Code2, title: 'Python 實作', desc: '用 NumPy / SymPy 實作微積分（開發中）。' },
  { to: '/applications', icon: BrainCircuit, title: 'AI 與 Quant 應用', desc: '梯度下降、反向傳播、選擇權 Greeks（開發中）。' },
]

export function Home() {
  const { next, lastVisited } = useProgress()
  const cont = lastVisited ? lessonById.get(lastVisited) : undefined
  useEffect(() => { document.title = 'Calculus Lab 微積分實驗室' }, [])
  return (
    <div className="space-y-16">
      <section className="grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <p className="chip mb-4">Intuition before memorization · Visualization before abstraction</p>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
            Calculus Lab<br />
            <span className="text-2xl md:text-3xl font-bold" style={{ background: 'linear-gradient(90deg,var(--accent),var(--accent-2),var(--cyan))', WebkitBackgroundClip: 'text', color: 'transparent' }}>微積分實驗室：從數學直覺到微積分精通</span>
          </h1>
          <p className="mt-4 text-lg muted">Understand Mathematics. Visualize Change. Master Calculus.</p>
          <p className="mt-3 muted">先理解為什麼，再操作圖形，然後推導、練習與應用。每堂課 15–25 分鐘，從零開始到大學微積分。</p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link to={next ? `/lesson/${next.id}` : '/courses'} className="btn btn-primary">開始學習 <ArrowRight size={16} /></Link>
            {cont && <Link to={`/lesson/${cont.id}`} className="btn btn-ghost"><PlayCircle size={16} />繼續：{cont.title}</Link>}
            <Link to="/diagnostic" className="btn btn-ghost">入門診斷（可跳過）</Link>
          </div>
        </div>
        <div className="card p-4"><HeroVisual /></div>
      </section>

      <section aria-labelledby="entries">
        <h2 id="entries" className="text-xl font-bold mb-4">從這裡開始</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ENTRIES.map(({ to, icon: Icon, title, desc }) => (
            <Link key={to} to={to} className="card p-5 hover:border-[var(--accent)] transition group">
              <Icon className="text-accent" size={22} />
              <h3 className="font-semibold mt-3 group-hover:text-accent">{title}</h3>
              <p className="text-sm muted mt-1">{desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid md:grid-cols-5 gap-3" aria-label="學習理念">
        {['Intuition before memorization.', 'Visualization before abstraction.', 'Understanding before calculation.', 'Practice before mastery.', 'Application before forgetting.'].map((s, i) => (
          <div key={s} className="card p-4"><span className="font-mono text-xs text-accent">0{i + 1}</span><p className="text-sm font-medium mt-1">{s}</p></div>
        ))}
      </section>
    </div>
  )
}
