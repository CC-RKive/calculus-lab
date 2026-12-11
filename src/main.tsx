import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import { App } from './app/App'

// 網站重新部署後，舊分頁可能找不到舊版的 chunk 檔案：自動重新整理一次以載入新版。
window.addEventListener('vite:preloadError', (e) => {
  if (sessionStorage.getItem('cl-chunk-reload')) return
  e.preventDefault()
  sessionStorage.setItem('cl-chunk-reload', '1')
  window.location.reload()
})
window.setTimeout(() => sessionStorage.removeItem('cl-chunk-reload'), 10_000)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
