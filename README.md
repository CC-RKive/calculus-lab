# Calculus Lab 微積分實驗室

**從數學直覺到微積分精通**
*Understand Mathematics. Visualize Change. Master Calculus.*

Calculus Lab 是一個可以部署在 GitHub Pages 的互動式微積分自學平台：系統化微型課程、真正可操作的數學視覺化、分級原創題庫與詳解、錯題本、間隔複習、學習儀表板，以及經查證的全球教材圖書館。所有功能都在瀏覽器中運作，不需要後端伺服器或帳號。

> 學習理念：Intuition before memorization · Visualization before abstraction · Understanding before calculation · Practice before mastery · Application before forgetting.

- GitHub Repository：`https://github.com/CC-RKive/calculus-lab`
- 網站網址：`https://cc-rkive.github.io/calculus-lab/`

> ⚠️ 上述網址在 Repository 建立並部署成功前尚不可用。目前狀態請見 [DEPLOYMENT.md](DEPLOYMENT.md)。

---

## 目前功能（v0.1.0，Phase 1 MVP）

| 功能 | 狀態 |
|---|---|
| 首頁、學習儀表板、學習地圖、課程總覽 | ✅ |
| 10 堂原創微型課程（Module 01–04 部分主題），每堂含 Why / Intuition / 先預測再揭曉 / 互動實驗 / 定義 / 逐步推導 / 3 個例題 / 練習 / 迷思 / 延伸學習 | ✅ |
| 互動實驗室：函數探索器、極限實驗室（含 ε-δ）、微分實驗室 | ✅ |
| 76 道原創題目（4 種難度、6 種題型），三階段提示＋完整詳解 | ✅ |
| 數學式答案判定（符號化簡＋數值反例，無法確認時誠實告知） | ✅ |
| 錯題本、間隔複習（1/3/7/14/30 天）、主動回想記憶卡 | ✅ |
| 入門診斷（可跳過） | ✅ |
| 全球教材圖書館：26 筆資源、9 筆可追溯社群證據、搜尋／篩選／情境推薦／收藏 | ✅ |
| 學習輔助（課程／題目／公式搜尋、個人化建議、複製問題給 AI） | ✅ |
| 學習紀錄（IndexedDB）、匯出／匯入 JSON、版本遷移 | ✅ |
| 深色／淺色／跟隨系統、響應式（手機／平板／桌面） | ✅ |
| 公式百科、Python 實作、跨領域應用、模擬測驗、其餘 12 個實驗室、Module 05–12 | 🚧 開發中（頁面明確標示，無假按鈕） |

完整進度：[ROADMAP.md](ROADMAP.md)、[CONTENT_STATUS.md](CONTENT_STATUS.md)。

## 技術架構

- **React 19 + TypeScript + Vite 8**，路由使用 **HashRouter**（GitHub Pages 重新整理子頁面不會 404）
- **Tailwind CSS 4**、Lucide Icons
- **KaTeX**：數學排版（`trust: false`）
- **math.js**：安全的數學式解析（AST 白名單驗證，不使用 `eval` / `Function`）
- **自製 SVG 繪圖元件**：在漸近線與不連續點自動斷開曲線
- **IndexedDB（idb）**：學習紀錄；LocalStorage 只存主題
- **Vitest**（單元測試）、**Playwright**（E2E，桌面＋手機）、**oxlint**（Lint）
- **GitHub Actions** → GitHub Pages

### 專案資料夾

```
calculus-lab/
├── .github/workflows/deploy.yml   # CI：型別檢查 → Lint → 測試 → 教材驗證 → Build → E2E → 部署
├── public/                        # favicon、theme-init.js（靜態檔案）
├── scripts/validate-content.ts    # 教材與題庫驗證（含數值交叉驗證）
├── src/
│   ├── app/          # App 路由、全域狀態（store）
│   ├── pages/        # 各頁面
│   ├── components/   # layout / math（KaTeX）/ charts（Plot）/ labs（實驗室）/ learning（題目卡、課程元件）
│   ├── content/      # 課程內容（precalculus、calculus-1）
│   ├── data/         # questions（題庫）、resources（教材 JSON）、modules（課程地圖）、formulas（記憶卡）
│   ├── lib/          # math（解析、數值方法、答案判定）、storage（IndexedDB、備份）、learning（SRS、熟練度）
│   ├── hooks/ types/ styles/
├── tests/unit/       # Vitest
├── tests/e2e/        # Playwright
└── *.md              # 文件
```

教材、題庫、參考資料與程式邏輯分離：新增一堂課或一道題目只需新增資料。

---

## 安裝與啟動

### macOS

1. 安裝 Node.js 20 以上（建議 22 LTS）：到 <https://nodejs.org> 下載安裝檔，或使用 Homebrew：
   ```bash
   brew install node
   ```
2. 確認版本：
   ```bash
   node -v
   ```
   ```bash
   npm -v
   ```
3. 安裝依賴並啟動：
   ```bash
   cd ~/Projects/calculus-lab
   ```
   ```bash
   npm install
   ```
   ```bash
   npm run dev
   ```
4. 以終端機顯示的網址開啟（通常是 `http://localhost:5173/calculus-lab/`，Port 若被占用會自動改用其他號碼，以實際輸出為準）。

### Windows

1. 到 <https://nodejs.org> 下載 LTS 安裝檔並安裝（勾選加入 PATH）。
2. 開啟 PowerShell，切換到專案資料夾後執行 `npm install`、`npm run dev`。

### 關閉網站

在執行 `npm run dev` 的終端機按 `Ctrl + C`。

## npm 指令

| 指令 | 用途 |
|---|---|
| `npm run dev` | 啟動開發伺服器（即時更新） |
| `npm run build` | 型別檢查並建置 production 版本到 `dist/` |
| `npm run preview` | 在本機預覽 `dist/`（模擬 GitHub Pages 子路徑） |
| `npm run lint` | 程式碼風格與常見錯誤檢查（oxlint） |
| `npm run typecheck` | TypeScript 型別檢查 |
| `npm run test` | 單元測試（數學正確性、SRS、備份遷移） |
| `npm run test:e2e` | 建置後以 Playwright 跑端對端測試（桌面＋手機；本機使用已安裝的 Google Chrome） |
| `npm run validate:content` | 驗證教材與題庫（ID、分類、選項、解答、數值交叉驗證） |
| `npm run check` | 依序執行以上所有檢查與建置 |

---

## 如何新增內容

### 新增課程
1. 在 `src/content/<階段>/` 的課程陣列中新增一個 `Lesson` 物件（型別見 `src/types/content.ts`）。必須包含 3 個例題（基礎／標準／進階）、預測題、至少 2 則迷思。
2. 若是新檔案，在 `src/content/index.ts` 匯入。
3. 在 `src/data/modules/curriculum.ts` 把模組狀態改為 `partial` 或 `available`。
4. 執行 `npm run validate:content`。

### 新增題目
1. 在 `src/data/questions/` 對應模組檔案中用 `q({...})` 新增題目，ID 格式 `mXX-qYYY`。
2. 數值／數學式題目務必設定 `verify`（例如 `{ type: 'derivative', f: 'sin(3x)' }`），驗證腳本會用數值方法與符號微分交叉檢查答案；觀念題用 `{ type: 'manual', note }`。
3. 執行 `npm run validate:content`，錯誤會列出題號與原因。

### 新增參考資料
編輯 `src/data/resources/resources.json`（欄位見 `Resource` 型別）。社群證據放在 `community-recommendations.json`，必須有真實來源網址；無法查證的資料請標示 `needs-verification`，不可捏造。

### 修改外觀
色彩與主題變數在 `src/styles/index.css`（`:root` 為淺色、`.dark` 為深色）。圖形色彩為 `--plot-1` ~ `--plot-4`。

---

## 學習紀錄備份

- 紀錄儲存在**目前的瀏覽器與裝置**，不會自動同步，也不會寫回 GitHub。
- 到「設定與備份」頁面按「匯出為 JSON」備份；在另一台電腦或正式網站按「選擇備份檔匯入」還原（會取代現有紀錄）。
- 本機開發網址與正式網址的儲存空間彼此獨立，請用匯出／匯入轉移。
- 清除瀏覽器資料會刪除紀錄，請定期備份。

## 更新與部署

日常更新流程：修改 → `npm run check` → `git commit` → `git push`（main）→ GitHub Actions 自動測試並部署。詳細步驟、首次設定與回復方式請見 [DEPLOYMENT.md](DEPLOYMENT.md)。

## 常見問題

| 問題 | 解法 |
|---|---|
| `npm install` 出現 `EEXIST` 快取錯誤 | npm 全域快取損壞。可改用 `npm install --cache /tmp/npm-cache`，或自行執行 `npm cache verify` 修復 |
| 開啟 `dist/index.html` 是空白頁 | 請用 `npm run preview`；網站設定了 `/calculus-lab/` 子路徑，不能直接以檔案開啟 |
| 部署後頁面空白 | 檢查 `vite.config.ts` 的 `base` 是否與 Repository 名稱一致 |
| 網站更新後看到舊版或「需要重新載入」 | 重新整理頁面即可（網站會自動嘗試一次） |
| 學習紀錄不見了 | 確認是同一瀏覽器、同一網址、非無痕模式；從備份檔匯入 |
| `npm run test:e2e` 找不到瀏覽器 | 安裝 Google Chrome，或設定 `PW_CHANNEL=` 並執行 `npx playwright install chromium` |

## 相關文件

[CLAUDE.md](CLAUDE.md) · [RESEARCH.md](RESEARCH.md) · [ROADMAP.md](ROADMAP.md) · [CONTENT_STATUS.md](CONTENT_STATUS.md) · [TEST_REPORT.md](TEST_REPORT.md) · [DEPLOYMENT.md](DEPLOYMENT.md) · [SECURITY.md](SECURITY.md) · [ATTRIBUTIONS.md](ATTRIBUTIONS.md) · [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) · [LICENSE](LICENSE) · [LICENSE-CONTENT.md](LICENSE-CONTENT.md) · [CHANGELOG.md](CHANGELOG.md)

## 授權

- **程式碼**：[MIT](LICENSE)
- **教材內容**（`src/content/`、`src/data/questions/`、`src/data/formulas/`、`src/data/resources/` 中的文字）：[CC BY-NC-SA 4.0](LICENSE-CONTENT.md)——可分享與改作，須姓名標示、非商業使用、相同方式分享。
- 第三方套件依其各自授權，見 [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)；外部教材只提供連結，授權依原站。
