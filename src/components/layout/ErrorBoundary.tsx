import { Component, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ children: ReactNode; resetKey: string }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null })
  }
  render() {
    if (!this.state.error) return this.props.children
    const chunk = /dynamically imported module|Importing a module script failed|Loading chunk/i.test(this.state.error.message)
    return (
      <div className="card p-6 max-w-xl" role="alert">
        <p className="font-semibold">{chunk ? '網站已更新，需要重新載入' : '這個頁面發生錯誤'}</p>
        <p className="text-sm muted mt-1">{chunk ? '你開啟的是舊版頁面，重新整理即可取得最新版本。學習紀錄不會遺失。' : '請重新整理後再試一次。你的學習紀錄儲存在瀏覽器中，不會因此遺失。'}</p>
        <button className="btn btn-primary mt-3" onClick={() => window.location.reload()}>重新整理</button>
      </div>
    )
  }
}
