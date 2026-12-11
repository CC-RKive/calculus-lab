# RESEARCH — 全球微積分教材研究

研究日期：2026-12-11　研究方式：實際網路搜尋（WebSearch）＋專業評估。
結構化資料：`src/data/resources/resources.json`（26 筆）、`community-recommendations.json`（9 筆）、`course-mapping.json`。

> 本文件明確區分三種資訊：**① 官方可查證資訊**、**② 社群使用者推薦**、**③ 本專案的專業評估**。
> 我們沒有捏造評論、討論串、觀看次數、推薦數量或網址。查不到的資訊標示「待查證」。

## 1. 研究方法與限制（請先讀）

- 進行了 11 次網路搜尋，涵蓋：r/learnmath 推薦、OpenStax 授權、MIT OCW 授權、自學教科書比較（Spivak / Stewart / Apostol）、臺大與陽明交大開放式課程、Strang 教科書、Professor Leonard 評價、3Blue1Brown 章節、Paul's Notes 使用條款、Active Calculus 授權、PTT / Dcard 推薦。
- **限制 1：Reddit 原始討論串未能直接取得。** 搜尋引擎多次回傳 Physics Forums、部落格、Reddit 鏡像站，而非 reddit.com 原文。因此 Reddit 證據只有 1 筆（經鏡像網址還原，標示未直接確認）與 1 筆二手轉述。
- **限制 2：Mathematics Stack Exchange 搜尋未回傳 MSE 頁面**，改以 Physics Forums 討論作為自學者社群證據，並標示其背景偏差。
- **限制 3：PTT 沒有找到相關推薦文；Dcard 只找到 1 筆**（筆記分享中的致謝，非推薦文）。
- **限制 4：搜尋摘要 ≠ 全文閱讀。** 部分社群證據是搜尋工具對多篇貼文的整理，已在 `biasOrLimitations` 註明「尚未逐篇人工閱讀」。
- **限制 5：未驗證影片精確時間戳記。** 課程中的影片集數依搜尋到的章節清單，不提供未查證的時間區間。
- 下一步需要人工補強的項目列於第 6 節。

## 2. 官方可查證資訊（①）

| 資源 | 查證結果 | 來源 |
|---|---|---|
| OpenStax Calculus Vol. 1 | 官方頁面標示 **CC BY-NC-SA 4.0**；需依指定格式署名；OpenStax 名稱與商標不在授權內。另有一個 Lumen Learning 轉載頁寫 CC BY 4.0，與官方衝突，以官方為準 | openstax.org/books/calculus-volume-1 |
| OpenStax Vol. 2、3 | 預期相同，**尚未逐冊確認** | — |
| MIT OCW 18.01SC | 課程頁存在（Jerison, Fall 2010）；**CC BY-NC-SA** 的引用格式來自第三方鏡像，MIT 官方頁未在搜尋結果中直接顯示授權版本 | ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010 |
| Strang《Calculus》RES.18-001 | OCW 資源頁標示 **CC BY-NC-SA**；涵蓋單變數與多變數 | ocw.mit.edu/courses/res-18-001-calculus-fall-2023 |
| Strang Highlights of Calculus RES.18-005 | 影片系列，官方描述適合高中生、大學生與任何需要理解微積分的人 | ocw.mit.edu/courses/res-18-005-highlights-of-calculus-spring-2010 |
| 3Blue1Brown Essence of Calculus | 官方主題頁存在；搜尋確認 11 集章節標題（另有文章稱 12 集，未能確認） | 3blue1brown.com/topics/calculus |
| Paul's Online Math Notes | 使用條款：商業使用需作者書面同意；不得把內容當作自己的講義 | tutorial.math.lamar.edu/Terms.aspx |
| Active Calculus | Runestone 版本標示 **CC BY-SA 4.0**；部分舊版目錄標示 NC，版本間不一致 | runestone.academy、activecalculus.org |
| 臺大 OCW 微積分（朱樺） | 數學系課程頁列出授課教師朱樺；**影片目前是否可觀看未確認** | ocw.aca.ntu.edu.tw |
| 臺大 OCW 微積分（非理工，翁秉仁） | 均一教育平台轉載 | junyiacademy.org/topics/ntu-ocw-103s121 |
| 陽明交大 OCW | 平台存在並有微積分相關課程；具體課程頁與授權**未查證** | ocw.nycu.edu.tw |

## 3. 社群使用者推薦（②）

| # | 平台 | 推薦對象 | 摘要 | 偏差／限制 |
|---|---|---|---|---|
| c1 | Physics Forums Insights | Keisler | 自學指南首推 Keisler 無窮小教科書；留言者認為此推薦具高度爭議 | 單一作者觀點，留言明確反對 |
| c2 | Physics Forums | Spivak | 「哪本最好」無共識；Spivak 解說精彩、習題優秀但常很難 | 參與者背景偏數理 |
| c3 | LessWrong | Stewart / Spivak | 以「是否含 ε-δ 證明」區分兩條路線 | 個人文章 |
| c4 | Physics Forums | Stewart | 普及、易讀，但有人認為嚴謹度不足；Apostol 偏向未來的數學家 | 多篇整理，未逐篇對應 |
| c5 | Hacker News（彙整頁） | Professor Leonard | 講解清楚、節奏慢不易跟丟 | 第三方彙整網站 |
| c6 | Reddit r/WGU_CompSci | Professor Leonard | 觀念簡單直覺，但影片很長 | 網址由鏡像還原，單一留言 |
| c7 | Dcard | 臺大朱樺 OCW | 學生筆記中致謝此課程 | 非推薦文 |
| c8 | 部落格（轉述 r/learnmath） | Stitz & Zeager | r/learnmath 指引作者找到免費先備數學教科書 | 二手轉述 |
| c9 | CUNY City Tech 課程網站 | 3Blue1Brown | 授課教師指定學生觀看 | 教育者使用，非學習者評價 |

**沒有找到的證據（誠實揭露）**：Khan Academy、The Organic Chemistry Tutor、PatrickJMT、Eddie Woo、Brilliant 本次搜尋沒有取得具體社群證據；它們以「待查證」狀態收錄，推薦理由屬於③專業評估。

## 4. 教材品質評估（③ 專業評估）

評分 1–5（5 最佳）。「社群證據」只計算第 3 節實際找到的證據。

| 資源 | 正確性 | 初學友善 | 完整性 | 視覺化 | 解題詳細 | 練習 | 解答 | 自學適用 | 語言難度 | 時間成本 | 社群證據 | 價格 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 3Blue1Brown | 5 | 5 | 2 | 5 | 2 | 1 | — | 4 | 中（英） | 低 | 教師指定 | 免費 |
| MIT 18.01SC | 5 | 3 | 5 | 2 | 4 | 5 | 5 | 5 | 中高（英） | 高 | 未找到 | 免費 |
| OpenStax Vol.1 | 5 | 4 | 5 | 3 | 4 | 5 | 3 | 4 | 中（英） | 高 | 未找到 | 免費 |
| Paul's Notes | 5 | 4 | 5 | 1 | 5 | 5 | 5 | 5 | 中（英） | 依需要 | 未找到 | 免費 |
| Professor Leonard | 5 | 5 | 5 | 2 | 5 | 2 | — | 4 | 中（英） | 很高 | 2 筆 | 免費 |
| Khan Academy | 5 | 5 | 4 | 3 | 4 | 5 | 5 | 5 | 低 | 中 | 未找到 | 免費 |
| Strang Calculus | 5 | 3 | 5 | 2 | 3 | 4 | 2 | 3 | 中高（英） | 高 | 未找到 | 免費 |
| Spivak | 5 | 1 | 4 | 1 | 3 | 5 | 2 | 2 | 高 | 很高 | 2 筆 | 付費 |
| Stewart | 5 | 4 | 5 | 3 | 4 | 5 | 3 | 4 | 中 | 高 | 2 筆 | 付費 |
| 臺大朱樺 | 5（推定） | 3 | 5 | 2 | 4 | 3 | 待查 | 4 | 中（中文） | 高 | 1 筆 | 免費 |

### 專業結論：給本專案使用者的建議組合

1. **直覺**：3Blue1Brown（每個模組開始前看對應集數，總長約 3 小時）。
2. **完整課程**：MIT 18.01SC（嚴謹＋附解答習題）；需要更慢的講解時用 Professor Leonard 對應片段（不必整支看完）。
3. **練習**：Paul's Notes（附完整解答）＋ Khan Academy（即時回饋）＋ 本站題庫。
4. **中文**：臺大朱樺（大學程度）、翁秉仁（入門），使用前確認影片可觀看。
5. **嚴謹進階**：先學會證明，再挑戰 Spivak。

### 微積分 × AI / Quant（③）

- **AI / ML**：鏈鎖律（反向傳播）、偏微分與梯度、Jacobian / Hessian、最佳化是核心；另需**線性代數**與**機率統計**，這兩者在 ML 的份量不低於微積分。
- **Quant**：微積分是必要但遠不充分的基礎；另需機率論、統計、數值方法、最佳化、隨機過程、**隨機微積分（Itô）**與程式設計。Black-Scholes 的推導需要隨機微積分，本站只介紹其中的微積分部分。
- **資安**：傳統密碼學主要依賴數論與離散數學，微積分的直接角色很小；微積分在 ML 安全、異常偵測、訊號處理中較相關。

## 5. 著作權使用原則

本站所有課程文字、例題、題目、解答與圖形皆為原創；外部資源只以連結推薦，不重製內容、不上傳 PDF、不複製字幕或題庫。見 [ATTRIBUTIONS.md](ATTRIBUTIONS.md)。

## 6. 待查證清單（下一次研究）

- [ ] 直接在 reddit.com 取得 r/learnmath、r/calculus 的推薦討論串原文
- [ ] Mathematics Stack Exchange 自學教科書討論
- [ ] MIT OCW 18.01SC / 18.02SC 官方頁尾授權版本
- [ ] OpenStax Vol. 2、3 授權
- [ ] Khan Academy、Professor Leonard、Organic Chemistry Tutor、PatrickJMT、Eddie Woo 官方頻道網址與社群證據
- [ ] 臺大朱樺課程影片可用性與授權標示；陽明交大、清大、成大微積分課程頁
- [ ] PTT（Math、studyteacher 等看板）推薦文
- [ ] 3Blue1Brown 各集精確時間戳記（若要在課程中引用片段）
- [ ] Harvard 公開數學教材
