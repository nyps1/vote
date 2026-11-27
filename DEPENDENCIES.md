# 環境依賴說明（DEPENDENCIES）

本專案為「高雄市楠梓區清翔里｜115 年投票資訊導覽」互動式視覺化網站，採用 Vue 3 Composition API、TypeScript、Tailwind CSS v4 與 D3.js 建置，並依據 `nextlevelbuilder/ui-ux-pro-max-skill` 產出之設計系統規範實作溫潤米色（`#F5F0E6`）與深炭灰（`#2D2B28`）無障礙配色。

## 1. 系統層級依賴（System Runtime）

| Package Name | Version | Purpose |
| :--- | :--- | :--- |
| Node.js | `20.12.2`（CI：`20.x`） | 前端開發伺服器與建置執行環境 |
| npm | `10.5.0` | 套件相依管理與指令腳本執行（支援 `npm ci` 鎖定安裝） |
| Python | `3.12.11` | 執行 `ui-ux-pro-max-skill` 本地設計系統檢索腳本（`search.py`） |

## 2. 執行期外部套件（Dependencies）

| Package Name | Version | Purpose |
| :--- | :--- | :--- |
| `vue` | `3.5.46` | 響應式元件框架（全面採用 `<script setup lang="ts">` 與生命週期清理） |
| `d3` | `7.9.2` | 資料驅動 SVG 視覺化（政見議題分布長條圖、政黨結構環形圖、公投門檻互動模擬儀表） |
| `lucide-vue-next` | `0.460.0` | 一致性向量 SVG 圖示集（遵循 `ui-ux-pro-max` 無 Emoji 規範） |

## 3. 開發與建置套件（DevDependencies）

| Package Name | Version | Purpose |
| :--- | :--- | :--- |
| `vite` | `6.4.6` | 模組打包器與本機開發／預覽伺服器 |
| `@vitejs/plugin-vue` | `5.2.4` | Vite 官方 Vue 單一檔案元件（SFC）編譯外掛 |
| `tailwindcss` | `4.3.5` | 工具類別 CSS 樣式系統（搭配語意化米色深灰 CSS 變數） |
| `@tailwindcss/vite` | `4.3.5` | Tailwind CSS v4 Vite 整合外掛 |
| `typescript` | `5.9.3` | 靜態型別系統與資料結構強型別定義 |
| `vue-tsc` | `2.2.12` | Vue 單一檔案元件 TypeScript 編譯期型別檢查 |
| `@types/d3` | `7.4.3` | D3.js TypeScript 型別宣告檔 |

## 4. 安裝與啟動指令

```bash
# 1. 下載專案並切換至專案目錄
git clone https://github.com/nyps1/vote.git
cd vote

# 2. 依 package-lock.json 鎖定版本安裝相依套件
npm ci

# 3. 啟動本機開發伺服器（預設 http://127.0.0.1:5173）
npm run dev

# 4. 執行型別檢查與正式版建置
npm run build

# 5. 預覽正式建置成果（預設 http://127.0.0.1:4173）
npm run preview
```
