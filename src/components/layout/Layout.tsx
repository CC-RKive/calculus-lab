import { useEffect, useRef, useState, type ReactNode } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { Menu, X, Sun, Moon, Monitor, Sigma } from 'lucide-react'
import { useStore, type Theme } from '../../app/store'

const NAV = [
  { to: '/dashboard', label: '儀表板' },
  { to: '/courses', label: '課程' },
  { to: '/playground', label: '實驗室' },
  { to: '/practice', label: '練習' },
  { to: '/review', label: '複習' },
  { to: '/resources', label: '資源' },
]
const MORE = [
  { to: '/roadmap', label: '學習地圖' },
  { to: '/diagnostic', label: '入門診斷' },
  { to: '/mistakes', label: '錯題本' },
  { to: '/tutor', label: '學習輔助' },
  { to: '/formula', label: '公式百科' },
  { to: '/python', label: 'Python 實作' },
  { to: '/applications', label: '跨領域應用' },
  { to: '/exam', label: '模擬測驗' },
  { to: '/settings', label: '設定與備份' },
  { to: '/about', label: '關於' },
]

function ThemeToggle() {
  const { theme, setTheme } = useStore()
  const order: Theme[] = ['system', 'light', 'dark']
  const next = order[(order.indexOf(theme) + 1) % 3]
  const Icon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor
  const label = { system: '跟隨系統', light: '淺色', dark: '深色' }
  return (
    <button className="btn btn-ghost !px-2.5" onClick={() => setTheme(next)} aria-label={`主題：${label[theme]}（點擊切換為${label[next]}）`} title={`主題：${label[theme]}`}>
      <Icon size={16} />
    </button>
  )
}

/** 計算有效學習時間：頁面可見且最近 2 分鐘內有互動。 */
function useStudyTimer() {
  const { addStudySeconds } = useStore()
  const lastActive = useRef(Date.now())
  useEffect(() => {
    const mark = () => { lastActive.current = Date.now() }
    const events = ['pointerdown', 'keydown', 'scroll', 'pointermove'] as const
    events.forEach((e) => window.addEventListener(e, mark, { passive: true }))
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - lastActive.current < 120_000) addStudySeconds(30)
    }, 30_000)
    return () => { events.forEach((e) => window.removeEventListener(e, mark)); window.clearInterval(id) }
  }, [addStudySeconds])
}

export function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { storageError } = useStore()
  const loc = useLocation()
  useStudyTimer()
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [loc.pathname])

  const linkCls = ({ isActive }: { isActive: boolean }) => `px-3 py-1.5 rounded-lg text-sm font-medium transition ${isActive ? 'surface-2 text-accent' : 'muted hover:text-[var(--text)]'}`

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 btn btn-primary z-50">跳到主要內容</a>
      <header className="sticky top-0 z-40 backdrop-blur-md border-b border-theme" style={{ background: 'color-mix(in srgb, var(--bg) 85%, transparent)' }}>
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2 font-bold tracking-tight">
            <span className="w-8 h-8 rounded-lg grid place-items-center text-white" style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent-2))' }}><Sigma size={18} /></span>
            <span>Calculus Lab</span>
          </Link>
          <nav className="hidden md:flex items-center gap-1 ml-4" aria-label="主要導覽">
            {NAV.map((n) => <NavLink key={n.to} to={n.to} className={linkCls}>{n.label}</NavLink>)}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <button className="btn btn-ghost !px-2.5" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="more-menu" aria-label="更多頁面">
              {open ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>
        {open && (
          <nav id="more-menu" className="border-t border-theme" aria-label="所有頁面">
            <div className="max-w-7xl mx-auto px-4 py-3 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-1">
              {[...NAV.map((n) => ({ ...n, mobileOnly: true })), ...MORE.map((n) => ({ ...n, mobileOnly: false }))].map((n) => (
                <NavLink key={n.to} to={n.to} className={(s) => `${linkCls(s)} ${n.mobileOnly ? 'md:hidden' : ''}`}>{n.label}</NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>
      {storageError && <div role="alert" className="bg-amber-500/15 text-amber-800 dark:text-amber-200 text-sm px-4 py-2 text-center">{storageError}</div>}
      <main id="main" className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-10">{children}</main>
      <footer className="border-t border-theme text-xs muted">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-wrap gap-x-6 gap-y-2">
          <span>Calculus Lab · Understand Mathematics. Visualize Change. Master Calculus.</span>
          <span>學習紀錄只儲存在此瀏覽器，請定期到「設定」匯出備份。</span>
          <Link to="/about" className="underline">關於與授權</Link>
        </div>
      </footer>
    </div>
  )
}

export function PageHeader({ title, en, desc, children }: { title: string; en?: string; desc?: ReactNode; children?: ReactNode }) {
  useEffect(() => { document.title = `${title} · Calculus Lab` }, [title])
  return (
    <div className="mb-6 md:mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{title}{en && <span className="ml-2 text-base font-medium muted">{en}</span>}</h1>
        {desc && <p className="muted mt-1 max-w-3xl">{desc}</p>}
      </div>
      {children}
    </div>
  )
}
