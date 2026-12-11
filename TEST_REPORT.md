# TEST_REPORT

最後執行：2026-12-11（本機，macOS 26.6.2、Node v22.16.0、Google Chrome via Playwright `channel: 'chrome'`）

| 檢查 | 指令 | 結果 |
|---|---|---|
| 型別檢查 | `npm run typecheck` | ✅ 無錯誤 |
| Lint | `npm run lint`（oxlint） | ✅ 0 errors；有 warnings（React Compiler 純度／memo 提示、only-export-components），已評估為非阻擋 |
| 單元測試 | `npm test` | ✅ 45 / 45 通過（math 32、learning 13） |
| 教材驗證 | `npm run validate:content` | ✅ 10 堂課、76 題（48 題數值／符號驗證、28 題人工審閱）、26 筆資源、9 筆社群證據 |
| 建置 | `npm run build` | ✅ 成功；mathjs chunk ≈ 643 KB（gzip ≈ 182 KB）、katex ≈ 259 KB、index ≈ 328 KB |
| E2E | `npm run test:e2e` | ✅ 14 / 14 通過（desktop＋mobile Pixel 7） |
| 相依套件 | `npm audit` | ✅ 0 vulnerabilities |

## 單元測試涵蓋
- parser：白名單、拒絕危險輸入（賦值、字串、未知函數、過長、過深）、別名、Unicode 正規化
- numeric：導數、極限（雙側、單側、跳躍 DNE、±∞）、黎曼和與 Simpson、Newton、找根
- answer：數值、特殊答案（DNE／∞／無解）、等價式（符號／有理化）、數值反例、`+C`、無法判定時回傳 uncertain
- learning：SRS 間隔與錯題本進出、熟練度、連續學習天數
- backup：驗證、v1→v2 遷移、拒絕錯誤格式

## E2E 涵蓋
- 22 個路由皆可載入、無 console error、無 4xx
- 深層連結重新整理
- 答錯 → 錯題本 → 重新整理後仍存在
- 提示與詳解顯示
- 等價數學式判定正確
- 微分實驗室斜率
- 匯出 JSON（schemaVersion 2）

## 手動瀏覽器檢查（preview build）
首頁、課程頁 KaTeX、嵌入實驗室、錯誤答案顯示反例、極限實驗室跳躍不連續、手機版、淺色模式資源頁：均正常。

## 線上部署驗證（2026-12-11）
GitHub Actions 全部步驟通過（含 CI 上的 Playwright）；線上首頁、課程頁、微分實驗室、深層連結正常，無 console error。

## 尚未測試
- Safari、Firefox（僅測 Chrome/Chromium）
- 螢幕閱讀器實測、完整無障礙稽核
- 實體行動裝置
