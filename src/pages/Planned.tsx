import { Link, useLocation } from 'react-router-dom'
import { Construction } from 'lucide-react'
import { PageHeader } from '../components/layout/Layout'

const INFO: Record<string, { title: string; en: string; phase: number; scope: string[] }> = {
  '/exam': { title: '模擬測驗', en: 'Exam', phase: 2, scope: ['依模組組卷、限時作答', '考後完整解析與弱點分析'] },
  '/formula': { title: '公式百科', en: 'Formula Encyclopedia', phase: 2, scope: ['可搜尋的公式（中英文）', '每個公式附符號解釋、使用條件、推導、例題、常見錯誤與收藏'] },
  '/python': { title: 'Calculus with Python', en: 'Python', phase: 2, scope: ['16 個 NumPy / SymPy / Matplotlib 專案', '可下載 Jupyter Notebook 與 Colab 連結（連結需在 GitHub Repository 建立後產生並驗證）', '瀏覽器內 Python（Pyodide）評估中'] },
  '/applications': { title: '跨領域應用', en: 'Mathematics in Action', phase: 4, scope: ['AI：Loss、Gradient Descent、Backpropagation 互動模擬器', 'Quant：連續複利、Greeks、Black-Scholes 的數學背景（僅教育用途，不提供投資建議）', '物理工程與資訊工程應用'] },
}

export function Planned() {
  const { pathname } = useLocation()
  const info = INFO[pathname]
  if (!info) return <NotFound />
  return (
    <div className="max-w-2xl">
      <PageHeader title={info.title} en={info.en} />
      <div className="card p-6 space-y-3">
        <p className="flex items-center gap-2 font-semibold"><Construction size={18} className="text-amber-500" />此功能尚未完成（預計 Phase {info.phase}）</p>
        <p className="text-sm muted">為避免假按鈕與假內容，這裡只列出規劃範圍：</p>
        <ul className="list-disc pl-5 text-sm">{info.scope.map((s) => <li key={s}>{s}</li>)}</ul>
        <Link to="/courses" className="btn btn-primary">先去上課</Link>
      </div>
    </div>
  )
}

export function NotFound() {
  return (
    <div className="max-w-xl py-10">
      <PageHeader title="找不到這個頁面" en="404" desc="網址可能有誤，或該內容尚未建立。" />
      <Link to="/" className="btn btn-primary">回到首頁</Link>
    </div>
  )
}
