import { Suspense, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '../components/layout/Layout'
import { LABS, LAB_COMPONENTS } from '../components/labs/registry'
import { lessonById } from '../content'
import { NotFound } from './Planned'

function Reveal({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="card p-4 text-sm">
      <p className="font-medium">{q}</p>
      {open ? <p className="mt-2 muted">{a}</p> : <button className="text-accent underline text-xs mt-2" onClick={() => setOpen(true)}>想好了，看解釋</button>}
    </li>
  )
}

export function LabPage() {
  const { id = '' } = useParams()
  const meta = LABS.find((l) => l.id === id)
  const C = LAB_COMPONENTS[id]
  if (!meta || !C) return <NotFound />
  return (
    <div className="space-y-8">
      <PageHeader title={`Lab ${String(meta.number).padStart(2, '0')}｜${meta.title}`} en={meta.titleEn} desc={meta.summary}>
        <Link to="/playground" className="btn btn-ghost">← 所有實驗室</Link>
      </PageHeader>
      <div className="grid md:grid-cols-2 gap-4 text-sm">
        <div className="card p-4"><p className="font-semibold mb-1">學習目標</p><ul className="list-disc pl-5">{meta.objectives.map((o) => <li key={o}>{o}</li>)}</ul></div>
        <div className="card p-4"><p className="font-semibold mb-1">操作說明</p><ul className="list-disc pl-5">{meta.howTo.map((o) => <li key={o}>{o}</li>)}</ul></div>
      </div>
      <section className="card p-4" aria-label="互動圖形">
        <Suspense fallback={<div className="h-96 grid place-items-center muted" role="status">載入互動圖形…</div>}><C /></Suspense>
      </section>
      <div className="grid md:grid-cols-2 gap-4 text-sm">
        <div className="card p-4"><p className="font-semibold mb-1">數學原理</p><ul className="list-disc pl-5 space-y-1">{meta.principle.map((o) => <li key={o}>{o}</li>)}</ul></div>
        <div className="card p-4"><p className="font-semibold mb-1">探索任務</p><ol className="list-decimal pl-5 space-y-1">{meta.tasks.map((o) => <li key={o}>{o}</li>)}</ol></div>
      </div>
      <section>
        <h2 className="font-semibold mb-2">觀察問題與結果解釋</h2>
        <ul className="grid md:grid-cols-2 gap-3">{meta.questions.map((q) => <Reveal key={q.q} {...q} />)}</ul>
      </section>
      <section className="text-sm">
        <h2 className="font-semibold mb-2">延伸練習：相關課程</h2>
        <div className="flex flex-wrap gap-2">{meta.relatedLessons.map((lid) => { const l = lessonById.get(lid); return l ? <Link key={lid} to={`/lesson/${lid}`} className="chip hover:border-[var(--accent)]">{l.title}</Link> : null })}</div>
      </section>
    </div>
  )
}
