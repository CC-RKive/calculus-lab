import { useRef, useState } from 'react'
import { Download, Upload, Trash2 } from 'lucide-react'
import { PageHeader } from '../components/layout/Layout'
import { useStore, type Theme } from '../app/store'
import { toDateKey } from '../lib/learning/srs'

export function Settings() {
  const { theme, setTheme, exportJson, importJson, resetAll, data } = useStore()
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, setPending] = useState<string | null>(null)
  const [confirmText, setConfirmText] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const download = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `calculus-lab-backup-${toDateKey(new Date())}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMsg({ ok: true, text: '已匯出備份檔。' })
  }

  const onFile = async (file: File) => {
    if (file.size > 20_000_000) return setMsg({ ok: false, text: '檔案過大。' })
    setPending(await file.text())
  }

  const doImport = async () => {
    if (!pending) return
    try {
      await importJson(pending)
      setMsg({ ok: true, text: '匯入成功，學習紀錄已取代為備份內容。' })
    } catch (e) {
      setMsg({ ok: false, text: `匯入失敗：${e instanceof Error ? e.message : '未知錯誤'}（目前資料未被更動）` })
    }
    setPending(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="設定與備份" en="Settings" />
      <section className="card p-5 space-y-3">
        <h2 className="font-semibold">外觀</h2>
        <div className="flex gap-2" role="radiogroup" aria-label="主題">
          {([['system', '跟隨系統'], ['light', '淺色'], ['dark', '深色']] as [Theme, string][]).map(([t, l]) => (
            <button key={t} role="radio" aria-checked={theme === t} className={`btn ${theme === t ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTheme(t)}>{l}</button>
          ))}
        </div>
      </section>

      <section className="card p-5 space-y-3">
        <h2 className="font-semibold">學習紀錄</h2>
        <div className="text-sm muted space-y-1">
          <p>學習紀錄預設儲存在<strong>目前的瀏覽器與裝置</strong>（IndexedDB），不會自動同步到其他電腦，也不會寫回 GitHub。</p>
          <p>清除瀏覽器資料可能造成紀錄遺失，請定期匯出備份。本機開發網址（localhost）與正式網站的儲存空間互相獨立，可用匯出／匯入轉移。</p>
          <p>目前：{data.attempts.length} 筆作答、{data.items.length} 道題目狀態、{data.lessons.length} 堂課程紀錄。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={download}><Download size={16} />匯出為 JSON</button>
          <label className="btn btn-ghost"><Upload size={16} />選擇備份檔匯入<input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} /></label>
        </div>
        {pending && (
          <div className="rounded-xl bg-amber-500/10 p-3 text-sm space-y-2" role="alertdialog" aria-label="確認匯入">
            <p>匯入會<strong>取代</strong>目前所有學習紀錄。建議先匯出目前資料。確定要匯入嗎？</p>
            <div className="flex gap-2"><button className="btn btn-primary" onClick={doImport}>確定匯入</button><button className="btn btn-ghost" onClick={() => setPending(null)}>取消</button></div>
          </div>
        )}
        {msg && <p role="status" className={`text-sm ${msg.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>{msg.text}</p>}
      </section>

      <section className="card p-5 space-y-3" style={{ borderColor: 'rgb(244 63 94 / .4)' }}>
        <h2 className="font-semibold text-rose-500">清除所有學習紀錄</h2>
        <p className="text-sm muted">此操作無法復原。請輸入「清除」兩個字確認。</p>
        <div className="flex gap-2">
          <input className="input !w-40 !font-sans" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} aria-label="輸入「清除」以確認" />
          <button className="btn btn-ghost !text-rose-500" disabled={confirmText !== '清除'} onClick={async () => { await resetAll(); setConfirmText(''); setMsg({ ok: true, text: '已清除所有學習紀錄。' }) }}><Trash2 size={16} />永久清除</button>
        </div>
      </section>
    </div>
  )
}
