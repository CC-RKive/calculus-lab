import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Circle, PenLine } from 'lucide-react'
import { PageHeader } from '../components/layout/Layout'
import { moduleById } from '../data/modules/curriculum'
import { lessonsForModule } from '../content'
import { questionsForModule } from '../data/questions'
import { useProgress } from '../hooks/useProgress'
import { MasteryBadge } from '../components/learning/Progress'
import mapping from '../data/resources/course-mapping.json'
import resources from '../data/resources/resources.json'
import { NotFound } from './Planned'

const BUNDLE_LABEL: Record<string, string> = { intuition: 'Best for Intuition', theory: 'Best for Theory', practice: 'Best for Practice', chinese: 'Best for Chinese Learners', applications: 'Best for Applications' }

export function ModulePage() {
  const { module = '' } = useParams()
  const m = moduleById(module)
  const prog = useProgress()
  if (!m) return <NotFound />
  const lessons = lessonsForModule(m.id)
  const bundle = (mapping.bundles as Record<string, Record<string, string>>)[m.id]
  const coveredTopics = lessons.length

  return (
    <div className="space-y-8">
      <PageHeader title={`Module ${String(m.number).padStart(2, '0')}｜${m.title}`} en={m.titleEn} desc={m.summary}>
        <Link to={`/practice?module=${m.id}`} className="btn btn-ghost"><PenLine size={16} />練習本模組（{questionsForModule(m.id).length} 題）</Link>
      </PageHeader>
      {m.extraPrerequisites && <div className="card p-4 text-sm"><strong>額外先備知識：</strong>{m.extraPrerequisites.join('；')}</div>}

      <section>
        <h2 className="font-semibold mb-3">課程</h2>
        {lessons.length === 0 ? <p className="muted text-sm">本模組課程開發中（Phase {m.plannedPhase}）。</p> : (
          <ol className="space-y-2">
            {lessons.map((l) => (
              <li key={l.id}>
                <Link to={`/lesson/${l.id}`} className="card p-4 flex items-center gap-4 hover:border-[var(--accent)]">
                  {prog.completed.has(l.id) ? <CheckCircle2 className="text-emerald-500 shrink-0" aria-label="已完成" /> : <Circle className="muted shrink-0" aria-label="未完成" />}
                  <div className="flex-1">
                    <p className="font-medium">{l.order}. {l.title}</p>
                    <p className="text-xs muted">{l.titleEn} · {l.minutes} 分鐘</p>
                  </div>
                  <MasteryBadge value={prog.lesson.get(l.id) ?? 0} />
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section>
        <h2 className="font-semibold mb-2">模組主題</h2>
        <p className="text-xs muted mb-3">已建立 {coveredTopics} 堂微型課程；其餘主題將在後續版本加入（不會以假內容填充）。</p>
        <div className="flex flex-wrap gap-2">{m.topics.map((t) => <span key={t} className="chip">{t}</span>)}</div>
      </section>

      {bundle && (
        <section>
          <h2 className="font-semibold mb-3">推薦教材組合</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {Object.entries(bundle).map(([k, rid]) => {
              const r = resources.find((x) => x.id === rid)
              return r ? (
                <a key={k} href={r.resourceUrl} target="_blank" rel="noopener noreferrer" className="card p-4 hover:border-[var(--accent)]">
                  <p className="text-xs text-accent font-semibold">{BUNDLE_LABEL[k]}</p>
                  <p className="text-sm font-medium mt-1">{r.title}</p>
                  <p className="text-xs muted">{r.author}</p>
                </a>
              ) : null
            })}
          </div>
          <Link to="/resources" className="text-sm text-accent underline mt-2 inline-block">查看完整教材圖書館與查證狀態</Link>
        </section>
      )}
    </div>
  )
}
