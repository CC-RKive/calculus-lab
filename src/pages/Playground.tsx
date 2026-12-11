import { Link } from 'react-router-dom'
import { FlaskConical, Lock } from 'lucide-react'
import { PageHeader } from '../components/layout/Layout'
import { LABS, PLANNED_LABS } from '../components/labs/registry'

export function Playground() {
  const all = [...LABS.map((l) => ({ ...l, ready: true as const })), ...PLANNED_LABS.map((p) => ({ ...p, ready: false as const }))].sort((a, b) => a.number - b.number)
  return (
    <div>
      <PageHeader title="數學互動實驗室" en="Math Playground" desc="所有圖形都是即時計算的互動視覺化，沒有預錄影片。目前開放 3 個實驗室，其餘標示開發階段。" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {all.map((l) => l.ready ? (
          <Link key={l.number} to={`/playground/${l.id}`} className="card p-5 hover:border-[var(--accent)] transition">
            <div className="flex items-center gap-2"><FlaskConical size={18} className="text-accent" /><span className="font-mono text-xs text-accent">LAB {String(l.number).padStart(2, '0')}</span></div>
            <h2 className="font-semibold mt-2">{l.title} <span className="muted text-sm font-normal">{l.titleEn}</span></h2>
            <p className="text-sm muted mt-1">{l.summary}</p>
          </Link>
        ) : (
          <div key={l.number} className="card p-5 opacity-60" aria-label={`${l.title}（開發中）`}>
            <div className="flex items-center gap-2"><Lock size={16} /><span className="font-mono text-xs">LAB {String(l.number).padStart(2, '0')}</span><span className="chip ml-auto">Phase {l.phase}</span></div>
            <h2 className="font-semibold mt-2">{l.title}</h2>
            <p className="text-sm muted mt-1">開發中，尚未提供。</p>
          </div>
        ))}
      </div>
    </div>
  )
}
