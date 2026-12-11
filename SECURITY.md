# SECURITY

## 架構
純靜態網站，無後端、無帳號、無追蹤、無第三方分析。學習紀錄只存在使用者瀏覽器的 IndexedDB。

## 措施
- **數學式解析**：`src/lib/math/parser.ts` 使用 math.js AST 白名單（運算子、函數、變數、常數），限制長度 200 字元、深度 40，禁止賦值、字串、物件、矩陣、函數定義等字元與節點。完全不使用 `eval` / `new Function`。
- **XSS**：不使用 `dangerouslySetInnerHTML`；唯一例外是 KaTeX 的 HTML 輸出，設定 `trust: false`、`maxSize`、`maxExpand`。教材文字以 React 節點渲染。
- **CSP**（production build 注入 meta）：`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'`。主題初始化腳本移至外部檔案以避免 inline script。
- **外部連結**：`target="_blank" rel="noopener noreferrer"`。
- **備份匯入**：`parseBackupText` 驗證大小（≤ 20 MB）、JSON、schema 版本與欄位型別，匯入前需確認。
- **秘密資訊**：程式碼與 workflow 不含任何 API Key / Token；`.env*` 已加入 `.gitignore`；`VITE_*` 變數會被打包公開，禁止放敏感資料。
- **CI**：最小權限；不使用 `pull_request_target`；不需 secrets。
- **相依套件**：`npm audit` 0 vulnerabilities（2026-12-11）。

## 已知限制
- GitHub Pages 無法設定 HTTP header，CSP 以 meta 實作（不支援 `frame-ancestors`）。
- `style-src 'unsafe-inline'` 為 KaTeX 與 React inline style 所需。

## 回報
請在 GitHub Issues 回報（repository 建立後）；涉及安全問題請勿公開細節。
