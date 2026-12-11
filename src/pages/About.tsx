import { PageHeader } from '../components/layout/Layout'
import { ALL_LESSONS } from '../content'
import { ALL_QUESTIONS } from '../data/questions'

export function About() {
  return (
    <div className="max-w-3xl space-y-6 text-sm">
      <PageHeader title="關於 Calculus Lab" en="About" desc="微積分實驗室：從數學直覺到微積分精通。" />
      <section className="card p-5 space-y-2">
        <h2 className="font-semibold">專案狀態（Phase 1 MVP）</h2>
        <p>目前提供 {ALL_LESSONS.length} 堂原創微型課程（Module 01–04 的部分主題）、{ALL_QUESTIONS.length} 道原創練習題、3 個互動實驗室、錯題本、間隔複習、學習儀表板與教材圖書館。其餘模組與功能明確標示為開發中。</p>
      </section>
      <section className="card p-5 space-y-2">
        <h2 className="font-semibold">內容與著作權</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>所有教學文字、例題、練習題、解答與數學圖形皆為本專案原創。</li>
          <li>外部教材（MIT OCW、OpenStax、3Blue1Brown、Paul's Online Notes 等）僅以連結方式推薦，不重製其內容；各資源授權標示於教材圖書館。</li>
          <li>OpenStax、MIT 等名稱與商標屬於其所有者。本站與這些機構沒有任何隸屬或背書關係。</li>
          <li>程式碼與教材內容的正式授權尚待專案擁有者確認（見 Repository 的 ATTRIBUTIONS.md）。</li>
        </ul>
      </section>
      <section className="card p-5 space-y-2">
        <h2 className="font-semibold">隱私</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>不需要註冊帳號，沒有追蹤或分析服務。</li>
          <li>學習紀錄只存在你的瀏覽器（IndexedDB），本站不會傳送到任何伺服器。</li>
          <li>網站設定了 Content Security Policy，只允許載入本站自身的程式與樣式。</li>
        </ul>
      </section>
      <section className="card p-5 space-y-2">
        <h2 className="font-semibold">數學正確性</h2>
        <p>數值型與數學式題目的答案由驗證腳本以數值方法與符號微分交叉驗證（每次部署前自動執行）；觀念題經人工審閱。若發現錯誤，歡迎在 GitHub Repository 回報。</p>
        <p>互動實驗室中的極限、導數與零點皆為數值近似，用於建立直覺，不能取代嚴格證明。</p>
      </section>
    </div>
  )
}
