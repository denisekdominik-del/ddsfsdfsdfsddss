# DenFolio

A glassmorphic, AI-augmented personal portfolio dashboard for Trading 212.
Drop a CSV (or PDF) statement → get live market data, allocation, performance vs S&P 500, AI insights from Claude, and personalised news.

> Local-first. No auth. Everything (your portfolio, watchlist) is persisted to `localStorage`. Only the API routes hit the network.

## Stack

- Next.js 14 (App Router) · TypeScript
- Tailwind CSS + custom glassmorphism utilities
- Framer Motion (page transitions, number counters, stagger reveals)
- Recharts (sparkline, area, donut)
- Zustand (persisted local state)
- `papaparse` for CSV, `pdf-parse` for PDF
- Yahoo Finance via `yahoo-finance2` (no API key)
- Anthropic Claude (`@anthropic-ai/sdk`) — model `claude-sonnet-4-20250514`

## Quick start

```bash
# 1. install deps
npm install

# 2. set up env
cp .env.local.example .env.local
# then edit .env.local and add ANTHROPIC_API_KEY=sk-ant-...

# 3. run dev server
npm run dev
```

Open <http://localhost:3000>.

## Uploading your first statement

1. In **Trading 212** → *History* → *Export* → **CSV**
2. Drop the file on the upload zone (or click to browse)
3. Hit **Analyze portfolio** — you’ll be redirected to `/dashboard`

PDFs are also supported: text is extracted with `pdf-parse`, then handed to Claude for structuring. CSV is preferred (faster, deterministic, no API key needed).

## Routes

| Route | What it shows |
| --- | --- |
| `/` | Upload landing page (drag & drop) |
| `/dashboard` | Hero, allocation donut, performance chart, AI insights, holdings table, news feed, watchlist mini, metrics |
| `/position/[ticker]` | Big price chart (1D / 1W / 1M / 1Y / All), AI thesis (buy/hold/trim/sell), ticker-specific news |
| `/watchlist` | Manage tickers with `> price`, `< price`, or `% day move` browser-notification alerts |

## API routes

All under `/api/*`. They run on Node.js (not edge):

- `POST /api/parse-portfolio` — multipart `file` (CSV or PDF) → `Portfolio` JSON
- `GET /api/quote?ticker=AAPL,MSFT` — one or more live quotes (Yahoo)
- `GET /api/history?ticker=AAPL&range=1mo` — historical candles
- `GET /api/news?tickers=AAPL,MSFT` — news with sentiment
- `POST /api/ai-insights` — body: `{ portfolio, quotes }` → AIInsights JSON
- `POST /api/ai-position-thesis` — body: `{ position, quote, news }` → PositionThesis JSON

## Configuration

Set in `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-...   # required for AI insights & PDF parsing
NEWSAPI_KEY=                   # optional — falls back to Yahoo Finance news
```

## Deploy to Vercel

```
vercel
```

Add `ANTHROPIC_API_KEY` in Vercel → Settings → Environment Variables. Done.

## Project structure

```
/app
  /api/{quote,history,news,parse-portfolio,ai-insights,ai-position-thesis}
  /dashboard
  /position/[ticker]
  /watchlist
  layout.tsx, page.tsx, loading.tsx, error.tsx, not-found.tsx, globals.css
/components
  nav.tsx
  /ui (glass-card, button, number-counter, skeleton, confetti, animated-background)
  /dashboard (hero, allocation-card, holdings-table, performance-card, ai-insights-card, news-feed, watchlist-mini, metrics-card)
  /charts (sparkline, donut, portfolio-chart, price-chart)
/lib (claude, parsers, market-data, store, hooks, utils)
/types (index.ts)
```

## Notes

- Performance chart reconstructs portfolio value as `Σ qty × historical_close` per holding. It’s directional; it doesn’t model when shares were bought.
- Sharpe is approximated from daily returns of the reconstructed series × √252.
- Diversification score is `1 − HHI` normalised to 0..100.
- Browser notifications throttle 1h per ticker so you don’t get spammed.
