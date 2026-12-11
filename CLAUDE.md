# CLAUDE.md — Calculus Lab 專案指引

給未來 Claude Code 工作階段的快速導覽。**不要重新建立網站**；延續既有程式與內容。

## 每次開始前依序閱讀
1. CLAUDE.md　2. README.md　3. ROADMAP.md　4. CONTENT_STATUS.md　5. TEST_REPORT.md　6. CHANGELOG.md

## 專案目標
互動式微積分自學平台（繁體中文為主、重要術語附英文），從先備數學到多變數微積分與 AI / Quant 應用。核心理念：Intuition before memorization → Visualization → Understanding → Practice → Application。

## 使用者背景
具基礎程式能力、想重建完整數學能力的自學者；長期方向：CS、AI/ML、資安、資料科學、Quant、研究所數學。**不假設已具備完整高中數學。**

## 技術架構
React 19 + TypeScript + Vite 8 + Tailwind 4 + HashRouter；KaTeX；math.js（只用於安全解析與符號運算）；自製 SVG 繪圖（`src/components/charts/Plot.tsx`）；IndexedDB（idb）；Vitest、Playwright、oxlint。純靜態，部署於 GitHub Pages，`base: '/calculus-lab/'`。

## 位置
- 本機：`~/Projects/calculus-lab`
- Repository（Public）：https://github.com/CC-RKive/calculus-lab
- 網站（已上線）：https://cc-rkive.github.io/calculus-lab/
- 部署狀態以 DEPLOYMENT.md 為準。

## 指令
`npm run dev` · `npm run build` · `npm run preview` · `npm run lint` · `npm run typecheck` · `npm test` · `npm run test:e2e` · `npm run validate:content` · `npm run check`（全部）
- 若 npm 全域快取損壞（EEXIST），用 `npm install --cache <暫存資料夾>`；不要擅自刪除使用者全域快取。
- E2E 本機使用已安裝的 Google Chrome（`channel: 'chrome'`）；CI 用 `PW_CHANNEL=''` + `playwright install chromium`。

## 重要目錄
- `src/content/**` 課程（`Lesson` 型別）；`src/content/index.ts` 匯總
- `src/data/questions/*.ts` 題庫（用 `q()` helper），`index.ts` 匯總
- `src/data/resources/*.json` 教材、社群證據、模組對應
- `src/data/modules/curriculum.ts` 12 模組與狀態（available / partial / planned）
- `src/lib/math/` parser（白名單解析）、numeric（數值方法）、answer（答案判定）
- `src/lib/learning/` srs（間隔複習）、mastery（熟練度）
- `src/lib/storage/` db（IndexedDB）、backup（匯出入、驗證、遷移；`CURRENT_SCHEMA_VERSION`）
- `src/components/labs/registry.ts` 實驗室清單（已完成與規劃中）
- `scripts/validate-content.ts` 教材驗證（CI 會執行，失敗即不部署）

## 數學教材規範
- 每堂課 10–25 分鐘，結構：Why → Intuition → Predict → Visualization → Definition → Derivation（如適用）→ 3 個例題（基礎／標準／進階）→ Practice → Misconceptions → Further（≤3 個資源）。
- 全部原創；外部資源只連結。數值觀察不得當作證明，文中需明說。
- 需要線性代數、機率、隨機微積分的主題必須標示先備知識。

## 題庫規範
- ID `mXX-qYYY`；必填：三階段提示、詳解步驟、說明、常見錯誤、`errorCategory`、`verify`。
- 數值／數學式題目必須有可自動驗證的 `verify`（value / evalAt / limit / limitInf / derivativeAt / derivative / integral / equivalent）；觀念題 `manual`。
- 證明題 `questionType: 'proof'`，詳解需含「自我評分標準」，不可宣稱自動驗證。
- 答案判定：符號化簡為 0 → 正確；數值反例 → 錯誤；其餘 → 「無法自動確認」，讓使用者自評。**不可以少數樣本點宣稱等價。**

## UI/UX 規範
深藍／靛藍／紫＋青色；支援深淺色與 reduced motion；圖形需座標軸、刻度、圖例，並以線型（不只顏色）區分；手機版重新排版；未完成功能標示「開發中」，**禁止假按鈕、假資料、Lorem Ipsum**。

## 安全規範
- 禁止 `eval` / `new Function` / `dangerouslySetInnerHTML`（唯一例外：KaTeX 輸出，`trust: false`）。
- 使用者輸入的數學式只能經 `parseExpression`（白名單、長度、深度限制）。
- 不放任何 API Key / Token；`VITE_*` 變數會公開。Production 有 CSP（vite.config.ts）。
- 匯入備份需經 `parseBackupText` 驗證。外部連結 `rel="noopener noreferrer"`。

## Git 規範
Conventional commits：feat / fix / docs / content / test / refactor / chore / ci。不 force push、不刪分支、不改全域 git 設定、不擅自改 Repository 可見性。推送前需使用者確認。

## 不可修改的核心原則
1. 數學正確性優先於題數。2. 不捏造研究、評論、網址、進度。3. 學習紀錄只存在使用者瀏覽器。4. 核心功能必須在純靜態環境運作。5. 熟練度依實際作答，不因開啟頁面而增加。

## 目前狀態（2026-12-11）
Phase 0 完成；Phase 1 MVP 完成（本機）：10 堂課、76 題、3 個實驗室、錯題本、SRS、儀表板、資源庫、診斷、設定。已推送並部署至 GitHub Pages（2026-12-11 驗證）。授權：程式碼 MIT、教材 CC BY-NC-SA 4.0（範圍見 LICENSE-CONTENT.md）。

## 下一步（Phase 2）
見 ROADMAP.md：Module 05–07 課程、最佳化／黎曼和／FTC 實驗室、公式百科、題庫擴充至 250 題、Python Notebook、單位圓實驗室。新增內容後務必執行 `npm run check` 並更新 CONTENT_STATUS.md、TEST_REPORT.md、CHANGELOG.md。
