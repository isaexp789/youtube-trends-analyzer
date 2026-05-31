# YouTube 熱門影片分析工具 / YouTube Trends Analyzer

一個可部署的 React + Vite Web App MVP，用 YouTube Data API v3 分析熱門影片、爆款關鍵字、分類排行與頻道近期表現，並用現代卡片牆 UI 呈現。

## 功能

- **不同地區熱門影片**：支援 Global、Taiwan、US、Korea、United Kingdom 等地區切換。
- **首頁 Dashboard**：一打開即可比較 News、Tech、People & Blogs、Music、Film、Tennis（ATP/WTA）與 Baseball（MLB）熱門影片。
- **時間篩選**：支援最近 24 小時、7 天、30 天、90 天、180 天、365 天，套用於 dashboard、關鍵字搜尋、分類分析與頻道分析。
- **關鍵字搜尋爆款影片**：輸入關鍵字後搜尋高觀看數影片，並支援依觀看數、按讚數、留言數、發布時間、互動率排序。
- **分類熱門影片**：支援 Music、News、Entertainment、Sports、Tech、People & Blogs 等分類，並可搭配地區與時間篩選。
- **特定頻道分析**：支援頻道名稱、Channel ID、@handle、YouTube 頻道 URL；顯示近期熱門影片、平均觀看數、互動率、發布頻率、最佳影片與標題主題。
- **卡片牆 UI**：每張卡片包含縮圖、標題、頻道、觀看數、按讚數、留言數、發布多久、發布日期、分類、互動率與 YouTube 連結。
- **基本錯誤處理**：缺少 API key、API quota/error、找不到頻道等情境會顯示提示。

## 技術棧

- React
- Vite
- Tailwind CSS v4
- YouTube Data API v3
- Vitest
- lucide-react icons

## 專案結構

```text
youtube-trends-analyzer/
├── index.html
├── package.json
├── vite.config.js
├── .env.example
├── .gitignore
├── README.md
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── styles.css
│   ├── components/
│   │   ├── CategorySection.jsx
│   │   ├── ChannelSummary.jsx
│   │   ├── ErrorBanner.jsx
│   │   ├── VideoCard.jsx
│   │   └── VideoGrid.jsx
│   ├── constants/
│   │   └── options.js
│   └── lib/
│       ├── videoMetrics.js
│       └── youtubeApi.js
└── tests/
    └── videoMetrics.test.js
```

## 安裝

```bash
npm install
```

## 申請 YouTube API key

1. 前往 [Google Cloud Console](https://console.cloud.google.com/)。
2. 建立或選擇一個 Project。
3. 前往 **APIs & Services → Library**。
4. 搜尋並啟用 **YouTube Data API v3**。
5. 前往 **APIs & Services → Credentials**。
6. 點選 **Create credentials → API key**。
7. 建議到 API key restrictions：
   - Application restrictions：依部署方式設定 HTTP referrers。
   - API restrictions：限制只允許 YouTube Data API v3。

## 設定 .env

複製範例檔：

```bash
cp .env.example .env
```

填入你的 key：

```env
VITE_YOUTUBE_API_KEY=你的_API_KEY
```

> 注意：Vite 前端環境變數會打包到瀏覽器端。若你需要完全隱藏 API key，下一步可擴充 Node.js/Express 或 serverless API proxy。

## 本機啟動

```bash
npm run dev
```

預設會在：

```text
http://localhost:5173
```

## 時間篩選邏輯

- Dashboard、Keyword Search、Category Analysis、Channel Analysis 使用 `publishedAfter` 模擬分析期間。
- 可選期間：Last 24 hours、Last 7 days、Last 30 days、Last 90 days、Last 180 days、Last 365 days。
- Official trending tab 使用 YouTube `chart=mostPopular`，代表 YouTube 官方目前熱門榜；YouTube API 不提供固定「本週 / 本月」官方熱門榜。
- Sports dashboard 已拆成使用者關注的 Tennis（ATP/WTA）與 Baseball（MLB）兩個內容區塊。

## 測試與建置

```bash
npm test
npm run build
npm run preview
```

## 部署

### Vercel

1. 將專案 push 到 GitHub。
2. 到 Vercel 新增 Project，匯入 GitHub repo。
3. Framework Preset 選 **Vite**。
4. Build Command：`npm run build`
5. Output Directory：`dist`
6. Environment Variables 新增：
   - `VITE_YOUTUBE_API_KEY=你的_API_KEY`
7. Deploy。

### Netlify

1. 將專案 push 到 GitHub。
2. 到 Netlify 選 **Add new site → Import an existing project**。
3. Build command：`npm run build`
4. Publish directory：`dist`
5. Environment variables 新增：
   - `VITE_YOUTUBE_API_KEY=你的_API_KEY`
6. Deploy。

### GitHub Pages

GitHub Pages 可部署靜態 Vite build，但仍需在 build 時提供環境變數。

1. 在 `vite.config.js` 視 repo 名稱加入 base，例如 repo 是 `youtube-trends-analyzer`：

```js
export default defineConfig({
  base: '/youtube-trends-analyzer/',
  plugins: [react(), tailwindcss()],
});
```

2. 在 GitHub repo → Settings → Secrets and variables → Actions 新增：
   - `VITE_YOUTUBE_API_KEY`
3. 新增 GitHub Actions workflow：

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
        env:
          VITE_YOUTUBE_API_KEY: ${{ secrets.VITE_YOUTUBE_API_KEY }}
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

4. Settings → Pages → Source 選 GitHub Actions。

## 可擴充功能

- **趨勢比較圖**：加入 Recharts / ECharts，追蹤不同地區、分類、關鍵字的觀看數與互動率差異。
- **頻道 benchmark**：輸入多個頻道，比較平均觀看數、互動率、發布頻率、最佳內容主題。
- **AI 摘要**：接入 OpenAI / Gemini / Claude API，自動摘要熱門影片標題、主題 cluster、爆款角度與內容建議。
- **後端 proxy**：用 Node.js + Express 或 serverless functions 隱藏 API key、做 cache、降低 quota 使用。
- **快取與 quota 管理**：使用 localStorage、Redis 或 edge cache 保存熱門結果。

## GitHub push 範例

```bash
git init
git add .
git commit -m "Initial YouTube trends analyzer MVP"
git branch -M main
git remote add origin https://github.com/<your-user>/<your-repo>.git
git push -u origin main
```
