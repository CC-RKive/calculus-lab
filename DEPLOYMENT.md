# DEPLOYMENT

## 目前狀態（2026-12-11）
- ✅ Repository：https://github.com/CC-RKive/calculus-lab（Public）
- ✅ 網站已上線並驗證：https://cc-rkive.github.io/calculus-lab/
- 首次部署 workflow run 48807141237：test-and-build ✅、deploy ✅
- 線上驗證（Chrome）：首頁、課程頁（KaTeX）、微分實驗室互動圖形、深層連結皆正常，無 console error
- 使用者決定：CC-RKive 為 Free 方案，private repo 無法使用 Pages，因此改為 **Public**
- 授權：程式碼 MIT、教材 CC BY-NC-SA 4.0

## 位置
- Repository：https://github.com/CC-RKive/calculus-lab
- 網站：https://cc-rkive.github.io/calculus-lab/

## 部署步驟
1. 安裝並登入 gh（由使用者自行操作，請勿在對話中貼上密碼或 Token）：
   ```bash
   brew install gh
   gh auth login
   gh auth status   # 確認帳號為 CC-RKive
   ```
2. 建立 repository 並推送（確認可見性後）：
   ```bash
   gh repo create CC-RKive/calculus-lab --public --source . --remote origin --push
   ```
3. GitHub → Settings → Pages → Source 選 **GitHub Actions**（或 `gh api -X POST repos/CC-RKive/calculus-lab/pages -f build_type=workflow`）。
4. 等待 `.github/workflows/deploy.yml` 完成，開啟網站驗證首頁、深層連結（`#/courses`）、實驗室、作答紀錄。

## Workflow 摘要
push / PR 到 main 時：`npm ci` → typecheck → lint → test → validate:content → build → Playwright（Chromium）→ 上傳 artifact → （僅 main push）deploy-pages。任何一步失敗都不會部署。權限最小化：預設 `contents: read`，deploy job 才有 `pages: write`、`id-token: write`。不需要任何 secret。

## Private repository 注意
GitHub Free 方案的 private repository 不支援 Pages；需 Pro / Team 等付費方案。

## 回復
Pages 會保留歷次 workflow；若新版有問題，可 revert commit 後再 push，或在 Actions 重新執行先前成功的 workflow。
