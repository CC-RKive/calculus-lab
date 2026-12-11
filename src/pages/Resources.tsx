import { useMemo, useState } from 'react'
import { ExternalLink, Star, ShieldCheck, ShieldQuestion, Search } from 'lucide-react'
import { PageHeader } from '../components/layout/Layout'
import resourcesRaw from '../data/resources/resources.json'
import communityRaw from '../data/resources/community-recommendations.json'
import { MODULES } from '../data/modules/curriculum'
import { useStore } from '../app/store'
import type { CommunityRecommendation, Resource } from '../types/content'

const resources = resourcesRaw as Resource[]
const community = communityRaw as CommunityRecommendation[]

const TYPE_LABEL: Record<Resource['resourceType'], string> = {
  'video-course': '影片課程', 'video-series': '影片系列', 'textbook-free': '免費教科書', 'textbook-commercial': '商業教科書',
  'lecture-notes': '講義', 'interactive-tool': '視覺化工具', practice: '練習題庫', platform: '學習平台',
}
const LANG = { en: '英文', 'zh-Hant': '繁體中文', multi: '多語' }
const DIFF = { beginner: '入門', intermediate: '中階', advanced: '進階', mixed: '不限' }
const PRICE = { free: '免費', freemium: '部分免費', paid: '付費' }
const STATUS: Record<Resource['verificationStatus'], string> = {
  'verified-official': '已於官方頁面查證', 'verified-search': '已透過搜尋找到官方頁面', 'needs-verification': '待查證',
}

const SCENARIOS = [
  { label: '我完全不懂微積分', ids: ['khan-calculus', '3b1b-essence', 'stitz-zeager'], why: '先補先備數學與直覺，再用即時回饋練習。' },
  { label: '我想快速理解一個觀念', ids: ['3b1b-essence', 'strang-highlights', 'desmos'], why: '短影片建立直覺，搭配繪圖工具驗證。' },
  { label: '我需要完整的大學課程', ids: ['mit-1801sc', 'prof-leonard', 'openstax-calc1'], why: '一個嚴謹課程、一個詳細講解、一本免費教科書。' },
  { label: '我需要中文教材', ids: ['ntu-chu-calculus', 'ntu-weng-calculus', 'nycu-ocw'], why: '中文大學開放式課程（部分課程頁與授權待查證）。' },
  { label: '我需要大量練習題', ids: ['pauls-notes', 'khan-calculus', 'openstax-calc1'], why: '附完整解答的練習 + 即時回饋 + 教科書習題。' },
  { label: '我想學 AI 所需的微積分', ids: ['3b1b-essence', 'mit-1802sc', 'openstax-calc3'], why: '鏈鎖律與多變數微積分是核心；另需線性代數與機率。' },
  { label: '我想學 Quant 所需的微積分', ids: ['mit-1801sc', 'mit-1802sc', 'strang-calculus'], why: '紮實的單變數＋多變數基礎；Quant 另需機率、統計、隨機過程與隨機微積分。' },
  { label: '我想準備大學或研究所考試', ids: ['pauls-notes', 'organic-chem-tutor', 'spivak'], why: '標準題型練習、解題示範，以及進階嚴謹度。' },
]

function ResourceCard({ r }: { r: Resource }) {
  const { isFavorite, toggleFavorite } = useStore()
  const fav = isFavorite(`resource:${r.id}`)
  const ev = community.filter((c) => r.communityEvidence.includes(c.id))
  const [open, setOpen] = useState(false)
  return (
    <article className="card p-5 flex flex-col gap-2">
      <div className="flex items-start gap-2">
        <div className="flex-1">
          <h3 className="font-semibold leading-snug">{r.title}</h3>
          <p className="text-xs muted">{r.author} · {r.institution}</p>
        </div>
        <button onClick={() => toggleFavorite(`resource:${r.id}`)} aria-pressed={fav} aria-label={fav ? '取消收藏' : '收藏'} className="p-1"><Star size={18} className={fav ? 'fill-amber-400 text-amber-400' : 'muted'} /></button>
      </div>
      <div className="flex flex-wrap gap-1">
        <span className="chip">{TYPE_LABEL[r.resourceType]}</span><span className="chip">{LANG[r.language]}</span><span className="chip">{DIFF[r.difficulty]}</span><span className="chip">{PRICE[r.pricing]}</span>
        {r.hasExercises && <span className="chip">有練習題</span>}{r.hasSolutions === true && <span className="chip">有解答</span>}{r.hasSolutions === 'partial' && <span className="chip">部分解答</span>}
      </div>
      <p className="text-sm">{r.recommendationReason}</p>
      <p className="text-xs muted">對應模組：{r.relatedModules.map((m) => MODULES.find((x) => x.id === m)?.number).join('、')} · 學習時間：{r.estimatedStudyTime}</p>
      {open && (
        <div className="text-sm space-y-2 border-t border-theme pt-2">
          <div><p className="font-semibold text-xs">優點</p><ul className="list-disc pl-5">{r.strengths.map((s) => <li key={s}>{s}</li>)}</ul></div>
          <div><p className="font-semibold text-xs">限制</p><ul className="list-disc pl-5">{r.limitations.map((s) => <li key={s}>{s}</li>)}</ul></div>
          <p className="text-xs"><span className="font-semibold">授權：</span>{r.license}</p>
          {ev.length > 0 && (
            <div><p className="font-semibold text-xs">社群推薦來源</p>
              <ul className="space-y-1">{ev.map((c) => (
                <li key={c.id} className="text-xs"><a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-accent underline">{c.platform}{c.publishedDate ? `（${c.publishedDate}）` : ''}</a>：{c.summary}<br /><span className="muted">限制：{c.biasOrLimitations}</span></li>
              ))}</ul>
            </div>
          )}
        </div>
      )}
      <div className="mt-auto pt-2 flex flex-wrap items-center gap-2 text-xs">
        <a href={r.resourceUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !py-1">前往資源<ExternalLink size={12} /></a>
        <button className="underline muted" onClick={() => setOpen((o) => !o)}>{open ? '收合' : '優缺點、授權與社群證據'}</button>
        <span className="ml-auto inline-flex items-center gap-1 muted" title={`最後查證：${r.lastVerifiedDate}`}>
          {r.verificationStatus === 'needs-verification' ? <ShieldQuestion size={13} className="text-amber-500" /> : <ShieldCheck size={13} className="text-emerald-500" />}{STATUS[r.verificationStatus]}
        </span>
      </div>
    </article>
  )
}

export function Resources() {
  const { data } = useStore()
  const [q, setQ] = useState('')
  const [f, setF] = useState({ lang: '', type: '', diff: '', price: '', module: '', exercises: false, solutions: false, evidence: false, verified: false, favorites: false })
  const [scenario, setScenario] = useState<number | null>(null)

  const list = useMemo(() => resources.filter((r) => {
    const text = `${r.title} ${r.author} ${r.institution} ${r.recommendationReason} ${r.categories.join(' ')}`.toLowerCase()
    return (!q || text.includes(q.toLowerCase())) && (!f.lang || r.language === f.lang) && (!f.type || r.resourceType === f.type) && (!f.diff || r.difficulty === f.diff) &&
      (!f.price || r.pricing === f.price) && (!f.module || r.relatedModules.includes(f.module)) && (!f.exercises || r.hasExercises) && (!f.solutions || r.hasSolutions === true) &&
      (!f.evidence || r.communityEvidence.length > 0) && (!f.verified || r.verificationStatus !== 'needs-verification') && (!f.favorites || data.favorites.some((x) => x.key === `resource:${r.id}`))
  }), [q, f, data.favorites])

  const sel = <K extends keyof typeof f>(k: K, label: string, opts: Record<string, string>) => (
    <label className="text-xs">{label}<select className="input mt-1 !py-1.5 text-sm" value={f[k] as string} onChange={(e) => setF((s) => ({ ...s, [k]: e.target.value }))}>
      <option value="">全部</option>{Object.entries(opts).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select></label>
  )

  return (
    <div className="space-y-8">
      <PageHeader title="全球教材圖書館" en="Resource Library" desc={`${resources.length} 筆資源、${community.length} 筆可追溯的社群推薦證據。每筆資源標示查證狀態；「待查證」代表網址或授權尚未在官方頁面逐一確認。本站只連結外部資源，不重製其內容。`} />

      <section aria-labelledby="scenarios">
        <h2 id="scenarios" className="font-semibold mb-3">依學習情境推薦</h2>
        <div className="flex flex-wrap gap-2">{SCENARIOS.map((s, i) => <button key={s.label} className={`chip !text-sm !py-1 ${scenario === i ? '!border-[var(--accent)] text-accent' : ''}`} onClick={() => setScenario(scenario === i ? null : i)}>{s.label}</button>)}</div>
        {scenario !== null && (
          <div className="mt-4 space-y-3">
            <p className="text-sm muted">{SCENARIOS[scenario].why}</p>
            <div className="grid md:grid-cols-3 gap-4">{SCENARIOS[scenario].ids.map((id) => { const r = resources.find((x) => x.id === id); return r ? <ResourceCard key={id} r={r} /> : null })}</div>
          </div>
        )}
      </section>

      <section aria-labelledby="all" className="space-y-4">
        <h2 id="all" className="font-semibold">搜尋與篩選</h2>
        <div className="card p-4 space-y-3">
          <label className="flex items-center gap-2"><Search size={16} className="muted" /><span className="sr-only">搜尋教材</span><input className="input !font-sans" placeholder="搜尋名稱、作者、機構、分類（中英文）" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {sel('lang', '語言', LANG)}{sel('type', '類型', TYPE_LABEL)}{sel('diff', '難度', DIFF)}{sel('price', '價格', PRICE)}
            {sel('module', '對應模組', Object.fromEntries(MODULES.map((m) => [m.id, `${m.number}. ${m.title}`])))}
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            {([['exercises', '有練習題'], ['solutions', '有完整解答'], ['evidence', '有社群推薦證據'], ['verified', '已查證官方頁面'], ['favorites', '只看收藏']] as const).map(([k, l]) => (
              <label key={k} className="flex items-center gap-1.5"><input type="checkbox" checked={f[k]} onChange={(e) => setF((s) => ({ ...s, [k]: e.target.checked }))} />{l}</label>
            ))}
          </div>
        </div>
        <p className="text-sm muted" aria-live="polite">找到 {list.length} 筆</p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{list.map((r) => <ResourceCard key={r.id} r={r} />)}</div>
      </section>
    </div>
  )
}
