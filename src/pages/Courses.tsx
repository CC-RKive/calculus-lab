import { Link } from 'react-router-dom'
import { Lock, CheckCircle2 } from 'lucide-react'
import { PageHeader } from '../components/layout/Layout'
import { MODULES, STAGES } from '../data/modules/curriculum'
import { lessonsForModule } from '../content'
import { useProgress } from '../hooks/useProgress'
import { MasteryBadge, ProgressBar } from '../components/learning/Progress'

const STATUS = { available: '已開放', partial: '部分開放', planned: '開發中' }

export function Courses() {
  const prog = useProgress()
  return (
    <div className="space-y-10">
      <PageHeader title="課程總覽" en="Courses" desc="四個學習階段、十二個核心模組。標示「開發中」的模組尚未提供課程內容，會在後續階段完成。" />
      {STAGES.map((s) => (
        <section key={s.id} aria-labelledby={`stage-${s.id}`}>
          <h2 id={`stage-${s.id}`} className="text-lg font-bold mb-3">{s.title} <span className="muted font-medium text-sm">{s.titleEn}</span></h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {MODULES.filter((m) => m.stage === s.id).map((m) => {
              const lessons = lessonsForModule(m.id)
              const done = lessons.filter((l) => prog.completed.has(l.id)).length
              const body = (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-accent">MODULE {String(m.number).padStart(2, '0')}</span>
                    <span className="chip">{m.status === 'planned' && <Lock size={11} />}{STATUS[m.status]}{m.plannedPhase ? `（Phase ${m.plannedPhase}）` : ''}</span>
                  </div>
                  <h3 className="font-semibold mt-2">{m.title}</h3>
                  <p className="text-xs muted">{m.titleEn}</p>
                  <p className="text-sm muted mt-2">{m.summary}</p>
                  {lessons.length > 0 && (
                    <div className="mt-3 space-y-1">
                      <div className="flex justify-between text-xs"><span className="muted">{done}/{lessons.length} 堂完成</span><MasteryBadge value={prog.module.get(m.id) ?? 0} /></div>
                      <ProgressBar value={prog.module.get(m.id) ?? 0} label={`${m.title} 熟練度`} />
                    </div>
                  )}
                </>
              )
              return m.status === 'planned'
                ? <div key={m.id} className="card p-5 opacity-70" aria-label={`${m.title}（開發中）`}>{body}</div>
                : <Link key={m.id} to={`/courses/${m.id}`} className="card p-5 hover:border-[var(--accent)] transition">{body}</Link>
            })}
          </div>
        </section>
      ))}
      <p className="text-sm muted flex items-center gap-2"><CheckCircle2 size={14} />目前已開放 {MODULES.filter((m) => m.status !== 'planned').length} 個模組中的部分課程，完整進度請見 <Link className="underline" to="/roadmap">學習地圖</Link>。</p>
    </div>
  )
}
