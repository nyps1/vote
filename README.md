# 高雄市楠梓區清翔里｜115 年投票資訊導覽（2026.11.28）

- **線上網站（GitHub Pages）**：https://nyps1.github.io/vote/
- **程式碼儲存庫**：https://github.com/nyps1/vote

本專案彙整中華民國 115 年（2026 年）11 月 28 日高雄市楠梓區清翔里之地方公職人員選舉與全國性公民投票案第 22 案完整官方資訊，並依據 [`nextlevelbuilder/ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) 設計系統規範建置互動式視覺化網站。

## 核心功能

1. **明日選票總覽與身分檢核**：呈現一般選民 4 張選票（市長淺黃、區域議員白、清翔里里長粉紅、公投第 22 案白），支援切換「年滿 20 歲一般選民」、「18 至 19 歲首投族」與「原住民選民」檢視應領選票差異。
2. **22 位候選人中選會官方公報政見**：完整收錄高雄市長（5 位）、高雄市議會第 4 選舉區左營楠梓市議員（12 位，含 7 份圖文公報逐字轉錄）及楠梓區清翔里里長（5 位，新設里首場選舉）之號次、政黨、學經歷與政見全文，支援即時搜尋、政黨與議題篩選、本機「標記已閱」與最多 3 人並排政見對照。
3. **D3.js 資料驅動視覺化**：提供政見議題分布長條圖（支援點擊長條直接篩選候選人）與推薦政黨結構環形圖，並附有無障礙文字數據表替代檢視。
4. **全國性公投第 22 案深層解析**：收錄中選會正式主文、20,003,835 位投票權人與 5,000,959 票（25%）門檻之 D3.js 互動模擬器、《公民投票法》第 30 條法律效力說明、5 場電視意見發表會對陣表，以及明確標註來源之同意與反對觀點對照。
5. **清翔里 21 鄰投開票所速查與檢查清單**：依官方公報收錄編號 0482 至 0488 共 7 處投開票所，點選鄰別即可定位投票地點與 Google 地圖導航，並提供投票前檢查清單與選罷法重要規定提醒。

## 設計系統檔案

- 主規範：`design-system/kaohsiung-qingxiang-2026-voter-guide/MASTER.md`
- 頁面覆寫（溫潤宣紙米色 `#F5F0E6`＋深炭灰 `#2D2B28`）：`design-system/kaohsiung-qingxiang-2026-voter-guide/pages/voter-guide.md`
- 環境依賴清單：`DEPENDENCIES.md`

## GitHub Pages 自動部署機制

1. 推送提交至 `main` 分支（或手動觸發 Actions 的 `workflow_dispatch`）時，`.github/workflows/deploy.yml` 會自動執行 `npm ci` 與 `npm run build`（含 `vue-tsc --noEmit` 型別檢核與 Vite 正式打包）。
2. 建置產物 `dist/`（含 `.nojekyll`、`favicon.svg` 與 `404.html`）將由 `peaceiris/actions-gh-pages@v4` 自動發佈至 `gh-pages` 分支，並觸發 GitHub Pages 更新 `https://nyps1.github.io/vote/`。
3. 專案採用相對基準路徑（`vite.config.ts` 中設定 `base: './'`），可同時相容 GitHub Pages 子路徑與本機 `npm run preview`。
