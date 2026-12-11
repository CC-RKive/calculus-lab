# CHANGELOG

格式參考 Keep a Changelog；版本採語意化版本。

## [Unreleased]
### Added
- 授權：程式碼 MIT（LICENSE）、教材內容 CC BY-NC-SA 4.0（LICENSE-CONTENT.md）；About 頁顯示授權說明

## [0.1.0] - 2026-12-11（已部署至 GitHub Pages）
### Added
- Phase 0：環境檢查、教材與社群研究（RESEARCH.md、resources / community / course-mapping JSON）、12 模組課程地圖
- 專案架構：React 19 + TypeScript + Vite 8 + Tailwind 4 + HashRouter，GitHub Pages base `/calculus-lab/`
- 安全數學式解析器（白名單）、數值方法、答案判定（符號／數值反例／無法確認）
- 10 堂課（M01–M04）、76 題（含三段提示、詳解、常見錯誤）、20 張記憶卡
- 實驗室：函數探索器、極限、微分
- 儀表板、學習路線、練習、錯題本、SRS 複習、診斷測驗、教材圖書館、學習助理（提示詞複製）、設定（匯出入、清除）
- 深淺色主題、reduced motion、手機版版面
- IndexedDB 本機紀錄與備份 schema v2（含 v1 遷移）
- Vitest（45）、Playwright（14）、教材驗證腳本、GitHub Actions 部署 workflow
- 文件：README、CLAUDE、RESEARCH、ROADMAP、CONTENT_STATUS、TEST_REPORT、DEPLOYMENT、SECURITY、ATTRIBUTIONS、THIRD_PARTY_LICENSES
### Fixed
- 重新部署後舊 chunk 404 造成白畫面：加入 `vite:preloadError` 重新載入與 ErrorBoundary
