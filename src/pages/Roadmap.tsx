import { Link } from 'react-router-dom'
import { PageHeader } from '../components/layout/Layout'
import { MODULES, STAGES } from '../data/modules/curriculum'
import { lessonsForModule } from '../content'
import { useProgress } from '../hooks/useProgress'
import { MasteryBadge } from '../components/learning/Progress'

export function Roadmap() {
  const prog = useProgress()
  return (
    <div>
      <PageHeader title="學習地圖" en="Roadmap" desc="從先備數學出發，依序通往單變數、進階與多變數微積分，最後連結 AI、Quant 與工程應用。箭頭代表先備關係。" />
      <ol className="relative border-l-2 border-theme ml-3 space-y-10">
        {STAGES.map((s) => (
          <li key={s.id} className="pl-6">
            <span className="absolute -left-[11px] w-5 h-5 rounded-full grid place-items-center text-[10px] text-white font-bold" style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent-2))' }}>{s.id}</span>
            <h2 className="font-bold">{s.title} <span className="muted text-sm font-normal">{s.titleEn}</span></h2>
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 mt-3">
              {MODULES.filter((m) => m.stage === s.id).map((m) => {
                const lessons = lessonsForModule(m.id)
                return (
                  <div key={m.id} className={`card p-4 ${m.status === 'planned' ? 'opacity-70' : ''}`}>
                    <div className="flex justify-between text-xs"><span className="font-mono text-accent">M{String(m.number).padStart(2, '0')}</span><span className="muted">{m.status === 'planned' ? `Phase ${m.plannedPhase}` : <MasteryBadge value={prog.module.get(m.id) ?? 0} />}</span></div>
                    <p className="font-semibold mt-1">{m.status === 'planned' ? m.title : <Link to={`/courses/${m.id}`} className="hover:text-accent">{m.title}</Link>}</p>
                    {m.prerequisites.length > 0 && <p className="text-xs muted mt-1">先備：{m.prerequisites.map((p) => `M${p.slice(1)}`).join('、')}</p>}
                    {m.extraPrerequisites && <p className="text-xs text-amber-600 dark:text-amber-300 mt-1">另需：{m.extraPrerequisites.join('；')}</p>}
                    {lessons.length > 0 && <ul className="mt-2 text-xs space-y-0.5">{lessons.map((l) => <li key={l.id}><Link to={`/lesson/${l.id}`} className={`hover:text-accent ${prog.completed.has(l.id) ? 'text-emerald-600 dark:text-emerald-400' : 'muted'}`}>{prog.completed.has(l.id) ? '✓ ' : '○ '}{l.title}</Link></li>)}</ul>}
                  </div>
                )
              })}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
