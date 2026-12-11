import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Circle, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react'
import { lessonById, lessonsForModule, nextLesson, prevLesson } from '../content'
import { moduleById } from '../data/modules/curriculum'
import { questionsForLesson } from '../data/questions'
import resources from '../data/resources/resources.json'
import { useStore } from '../app/store'
import { useProgress } from '../hooks/useProgress'
import { MathText, Tex } from '../components/math/Tex'
import { PredictBox, EmbeddedLab, Derivation, Example } from '../components/learning/LessonParts'
import { QuestionCard } from '../components/learning/QuestionCard'
import { MasteryBadge } from '../components/learning/Progress'
import { NotFound } from './Planned'

const PURPOSE = { intuition: '建立直覺', complete: '完整講解', practice: '練習題' }

function Section({ id, n, title, en, children }: { id: string; n: string; title: string; en: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-20 space-y-3">
      <h2 id={`${id}-h`} className="text-lg font-bold"><span className="font-mono text-xs text-accent mr-2">{n}</span>{title} <span className="text-sm font-medium muted">{en}</span></h2>
      {children}
    </section>
  )
}

export function LessonPage() {
  const { id = '' } = useParams()
  const lesson = lessonById.get(id)
  const { visitLesson, completeLesson } = useStore()
  const prog = useProgress()
  const [labOpen, setLabOpen] = useState(false)
  const [qIndex, setQIndex] = useState(0)

  useEffect(() => {
    if (lesson) {
      visitLesson(lesson.id)
      document.title = `${lesson.title} · Calculus Lab`
    }
    setLabOpen(false)
    setQIndex(0)
  }, [lesson, visitLesson])

  if (!lesson) return <NotFound />
  const mod = moduleById(lesson.moduleId)!
  const siblings = lessonsForModule(lesson.moduleId)
  const qs = questionsForLesson(lesson.id)
  const next = nextLesson(lesson.id), prev = prevLesson(lesson.id)
  const done = prog.completed.has(lesson.id)

  return (
    <div className="grid lg:grid-cols-[240px_1fr] gap-8">
      <aside className="hidden lg:block">
        <nav className="sticky top-20 space-y-4 text-sm" aria-label="本模組課程">
          <Link to={`/courses/${mod.id}`} className="text-xs muted hover:text-accent">← Module {String(mod.number).padStart(2, '0')}｜{mod.title}</Link>
          <ol className="space-y-1">
            {siblings.map((l) => (
              <li key={l.id}>
                <Link to={`/lesson/${l.id}`} aria-current={l.id === lesson.id ? 'page' : undefined} className={`flex gap-2 items-start rounded-lg px-2 py-1.5 ${l.id === lesson.id ? 'surface-2 text-accent font-semibold' : 'muted hover:text-[var(--text)]'}`}>
                  {prog.completed.has(l.id) ? <CheckCircle2 size={15} className="text-emerald-500 mt-0.5 shrink-0" /> : <Circle size={15} className="mt-0.5 shrink-0" />}{l.title}
                </Link>
              </li>
            ))}
          </ol>
          <div className="border-t border-theme pt-3 space-y-1 text-xs">
            {[['why', 'Why'], ['intuition', 'Intuition'], ['viz', 'Visualization'], ['definition', 'Definition'], ['derivation', 'Derivation'], ['examples', 'Examples'], ['practice', 'Practice'], ['misconceptions', 'Misconceptions'], ['further', 'Further Learning']].map(([a, l]) => (
              <a key={a} href={`#${a}`} onClick={(e) => { e.preventDefault(); document.getElementById(a)?.scrollIntoView({ behavior: 'smooth' }) }} className="block muted hover:text-accent">{l}</a>
            ))}
          </div>
        </nav>
      </aside>

      <article className="min-w-0 space-y-10 prose-lesson">
        <header className="space-y-2">
          <p className="text-xs muted"><Link to="/courses" className="hover:text-accent">課程</Link> / <Link to={`/courses/${mod.id}`} className="hover:text-accent">{mod.title}</Link></p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{lesson.title}</h1>
          <p className="muted">{lesson.titleEn} · 約 {lesson.minutes} 分鐘 · <MasteryBadge value={prog.lesson.get(lesson.id) ?? 0} /></p>
          <div className="card p-4 text-sm"><p className="font-semibold mb-1">學習目標</p><ul className="list-disc pl-5">{lesson.objectives.map((o) => <li key={o}>{o}</li>)}</ul></div>
        </header>

        <Section id="why" n="01" title="為什麼需要學？" en="Why"><p><MathText text={lesson.why} /></p></Section>

        <Section id="intuition" n="02" title="建立數學直覺" en="Intuition">
          {lesson.intuition.map((p, i) => <p key={i}><MathText text={p} /></p>)}
        </Section>

        <Section id="viz" n="03" title="互動式視覺化" en="Visualization">
          <PredictBox p={lesson.predict} onRevealed={() => setLabOpen(true)} />
          {lesson.lab && (labOpen ? <EmbeddedLab lab={lesson.lab} /> : <button className="btn btn-ghost" onClick={() => setLabOpen(true)}>直接開啟實驗</button>)}
          {lesson.lab && <Link to={`/playground/${lesson.lab.id}`} className="text-sm text-accent underline">在完整實驗室頁面開啟（含探索任務）</Link>}
        </Section>

        <Section id="definition" n="04" title="正式數學定義" en="Definition">
          <div className="card p-5 space-y-3">
            <p><MathText text={lesson.definition.statement} /></p>
            {lesson.definition.math?.map((m) => <Tex key={m} display math={m} />)}
            {lesson.definition.conditions && <div className="text-sm"><p className="font-semibold">使用條件</p><ul className="list-disc pl-5">{lesson.definition.conditions.map((c) => <li key={c}><MathText text={c} /></li>)}</ul></div>}
            {lesson.definition.exceptions && lesson.definition.exceptions.length > 0 && <div className="text-sm"><p className="font-semibold">注意例外</p><ul className="list-disc pl-5">{lesson.definition.exceptions.map((c) => <li key={c}><MathText text={c} /></li>)}</ul></div>}
          </div>
        </Section>

        {lesson.derivation && (
          <Section id="derivation" n="05" title="公式推導" en="Derivation"><Derivation title={lesson.derivation.title} steps={lesson.derivation.steps} /></Section>
        )}

        <Section id="examples" n="06" title="完整範例" en="Worked Examples">
          {lesson.examples.map((ex, i) => <Example key={i} ex={ex} index={i} />)}
        </Section>

        <Section id="practice" n="07" title="練習題" en="Practice">
          {qs.length === 0 ? <p className="muted text-sm">本課題目建置中。</p> : (
            <>
              <div className="flex items-center gap-2 text-sm">
                <button className="btn btn-ghost !px-2" disabled={qIndex === 0} onClick={() => setQIndex((i) => i - 1)} aria-label="上一題"><ChevronLeft size={16} /></button>
                <span>第 {qIndex + 1} / {qs.length} 題</span>
                <button className="btn btn-ghost !px-2" disabled={qIndex >= qs.length - 1} onClick={() => setQIndex((i) => i + 1)} aria-label="下一題"><ChevronRight size={16} /></button>
              </div>
              <QuestionCard key={qs[qIndex].id} q={qs[qIndex]} />
            </>
          )}
        </Section>

        <Section id="misconceptions" n="08" title="常見迷思" en="Common Misconceptions">
          <div className="grid md:grid-cols-2 gap-3">
            {lesson.misconceptions.map((m) => (
              <div key={m.myth} className="card p-4 text-sm">
                <p className="text-rose-500 font-semibold">✗ <MathText text={m.myth} /></p>
                <p className="mt-1">✓ <MathText text={m.truth} /></p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="further" n="09" title="延伸學習" en="Further Learning">
          <ul className="grid md:grid-cols-3 gap-3">
            {lesson.further.map((f) => {
              const r = resources.find((x) => x.id === f.resourceId)
              if (!r) return null
              return (
                <li key={f.resourceId} className="card p-4 text-sm">
                  <p className="text-xs text-accent font-semibold">{PURPOSE[f.purpose]}</p>
                  <a href={r.resourceUrl} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-accent inline-flex items-center gap-1">{r.title}<ExternalLink size={12} /></a>
                  <p className="muted text-xs mt-1">{f.note}</p>
                </li>
              )
            })}
          </ul>
          <p className="text-xs muted">外部連結開啟官方網站；章節與集數依搜尋結果整理，尚未逐一核對精確時間戳記。</p>
        </Section>

        <footer className="border-t border-theme pt-6 flex flex-wrap gap-3 items-center justify-between">
          {prev ? <Link className="btn btn-ghost" to={`/lesson/${prev.id}`}><ChevronLeft size={16} />{prev.title}</Link> : <span />}
          <button className={`btn ${done ? 'btn-ghost' : 'btn-primary'}`} onClick={() => completeLesson(lesson.id)}>{done ? '✓ 已完成（可重新標記）' : '標記本課完成'}</button>
          {next ? <Link className="btn btn-ghost" to={`/lesson/${next.id}`}>{next.title}<ChevronRight size={16} /></Link> : <span />}
        </footer>
        <p className="text-xs muted">「完成」只代表你讀完本課；熟練度仍依練習題的實際作答計算。</p>
      </article>
    </div>
  )
}
