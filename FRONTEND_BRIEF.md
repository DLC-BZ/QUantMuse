# EliosQuant — Frontend Design Brief

Audience: **Claude Design** (or any designer/design-system partner) producing the next-generation frontend for EliosQuant.

Purpose: give you exactly what you need to design a production dashboard that matches the backend's real capabilities, without guessing.

> **Important.** Do **not** design around the current `static/index.html` + `static/js/app.js` prototype. It is a Bootstrap 5 stub meant to validate plumbing. The real frontend will be built from scratch (our target stack is **Next.js 14 App Router + TypeScript + Tailwind + shadcn/ui**, but submit proposals if you disagree).

---

## 1. Product in one paragraph

EliosQuant is a quantitative-trading workbench. A trader/researcher logs in, explores market data, screens stocks by factors, tests strategies against history, and — once confident — monitors live performance and AI-generated market commentary. It is a **research + monitoring** product, not a consumer brokerage. Users are quant-curious professionals: they expect dense tables, fast charts, keyboard shortcuts, and a colour scheme that is calm during 10-hour sessions.

---

## 2. Users & jobs-to-be-done

Three primary personas. Design all core flows for persona A first; B and C reuse the same components.

### A. Quant Researcher (primary)
- **Goal:** test a strategy idea end-to-end in under 10 minutes.
- **Flows:** pick factors → screen universe → configure strategy → run backtest → inspect equity curve, drawdowns, trade log → iterate parameters.
- **Pain to solve:** current workflow is Jupyter + screenshots; wants shareable, reproducible runs.

### B. Portfolio Manager
- **Goal:** watch live portfolio, risk limits, and strategy status.
- **Flows:** morning check of overnight P&L, position risk, alerts → spot-check a strategy before it rebalances → approve/reject AI recommendations.
- **Pain to solve:** needs a single "heads-up" dashboard, not ten tabs.

### C. Analyst / Intern
- **Goal:** read AI-generated market commentary, explore sentiment.
- **Flows:** paste news/tweets → see sentiment breakdown → read LLM summary → save notes.

---

## 3. Information architecture

Eight top-level areas. Left-nav, collapsible, icon + label.

1. **Overview** — daily heads-up dashboard (default route `/`).
2. **Market** — symbol explorer: search → chart + fundamentals + live ticker.
3. **Factors** — multi-factor screener (momentum, value, quality, size, volatility). Grid of results, exportable.
4. **Strategies** — library of built-in + custom strategies; detail page per strategy.
5. **Backtests** — run, history, comparison view.
6. **Portfolio** — positions, P&L, risk (VaR, drawdown, beta, volatility).
7. **AI / Intel** — sentiment analysis tools, LLM market commentary, news feed.
8. **Settings** — API keys, exchanges, notifications, users.

Global elements: top bar with symbol search (⌘K), run-status indicator, theme toggle, user menu.

---

## 4. Screens — detail

For each screen: purpose, key data, primary actions, and which backend endpoint feeds it. Endpoints live at `https://<service>.up.railway.app` — see `DEPLOYMENT.md` for full list.

### 4.1 Overview
- **Hero row (4 KPI cards):** portfolio value, daily P&L, active strategies, open positions. Source: `GET /api/portfolio/status`, `GET /api/system/status`.
- **Equity curve (90 d)** — line chart. Source: `GET /api/portfolio/status` (to be extended with `equity_curve[]`).
- **Risk panel** — VaR 95, CVaR 95, Beta, Volatility, Max Drawdown. Four mini cards with sparklines.
- **Recent trades** — table, 10 rows, live-tails. Source: `GET /api/trades/recent?limit=10`.
- **System health** — tiny status strip: API, database, Redis, WS connections.
- **Empty state:** first-run walkthrough (connect Binance, import first strategy).

### 4.2 Market / Symbol explorer
- **Symbol search** (⌘K) with type-ahead.
- **Candlestick chart** with zoom, crosshair, volume pane, overlay indicators (MA, EMA, Bollinger, RSI, MACD). TradingView Lightweight Charts or equivalent.
- **Timeframe selector:** 1m / 5m / 15m / 1h / 1d / 1w.
- **Right sidebar:** symbol stats (24 h change, volume, market cap), AI sentiment score, recent news headlines.
- Source: `GET /api/market/data/{symbol}?period=1y`. Live tick data comes via WebSocket (see §5).

### 4.3 Factors
- **Factor library** — cards for momentum, value, quality, size, volatility. Each shows IC, IR, win-rate, hit-rate.
- **Screener builder** — pick factors → set filters (slider + min/max) → run. Output: ranked table.
- **Correlation heatmap** — factors vs. factors, factors vs. returns.
- Source: `POST /api/factors/analyze` with `{symbols, factors, start_date, end_date}`.

### 4.4 Strategies
- **Library view** — cards for each strategy (see list in §6).
- **Strategy detail** — description, parameter schema (dynamic form driven by `get_parameter_schema()` — see `data_service/strategies/builtin_strategies.py:18`), latest backtest summary, run button.
- **Custom strategy editor** (v2) — Monaco editor + preview.
- Source: `GET /api/strategies` (list); strategy detail endpoint to be added.

### 4.5 Backtests
- **Run form** — strategy, symbols (multi-select), date range, initial capital, commission, rebalance frequency.
- **Results page:**
  - Equity curve with benchmark overlay.
  - Metrics grid: total return, CAGR, Sharpe, Sortino, max DD, calmar, win-rate, trades count.
  - Drawdown chart.
  - Monthly returns heatmap.
  - Trade log table, filterable.
- **History** — list of past runs, clickable; **Compare** — side-by-side up to 3 runs.
- Source: `POST /api/backtest/run`; backtest history endpoint to be added.

### 4.6 Portfolio
- **Top cards:** total value, cash, daily P&L, total P&L.
- **Positions table** — symbol, quantity, avg cost, market value, unrealised P&L, weight, P&L %. Sortable, with row expand for trade history.
- **Allocation donut** (by symbol, by sector).
- **Risk tab:** VaR 95 / CVaR 95 / Beta / Volatility / max drawdown time-series.
- Source: `GET /api/portfolio/status`.

### 4.7 AI / Intel
- **Sentiment analyser** — paste text area → breakdown card: label, confidence, keywords, topics. Source: `POST /api/ai/analyze` with `{text, analysis_type: "sentiment"}`.
- **LLM market commentary** — "ask the market" prompt box → streamed answer. Source: `POST /api/ai/analyze` with `{analysis_type: "market_analysis"}` (will need SSE once LLM wired up).
- **News feed** — aggregated news with sentiment badges per item.

### 4.8 Settings
- API keys (Binance, OpenAI, Alpha Vantage) — masked inputs, test-connection button.
- Notifications (email, Slack, Telegram toggles).
- Risk limits (daily loss, max position, max leverage).
- Appearance (theme, density).

---

## 5. Real-time behaviour

Some screens need live updates. Backend status:

| Screen | Data freshness need | Current backend | What frontend should assume |
|---|---|---|---|
| Overview P&L | every 5–10 s | REST only | Poll `/api/portfolio/status` every 10 s. |
| Symbol chart ticker | sub-second | `data_service/realtime/` exists, not exposed | **Design for a WebSocket at `/ws/market/{symbol}`** — backend will add it. Fall back to 1 s polling. |
| Trades list | event-driven | REST only | Poll every 15 s. |
| System health | 30 s | REST | Poll. |

Design the chart components with a **streaming data contract** (e.g. `onTick(symbol, price, volume, ts)`) so the data source can be swapped from poll to WS without UI changes.

---

## 6. Strategy catalogue (what to display)

Pulled from `data_service/strategies/builtin_strategies.py` and `GET /api/strategies`:

1. **Momentum** — price momentum, configurable lookback (20–252 d), top-N (5–100), min-momentum threshold. Rebalance: daily / weekly / monthly / quarterly.
2. **Value** — P/E max 25, P/B max 3, ROE min 15 %.
3. **Mean Reversion** — Bollinger Bands, 2 σ, 20-day window.
4. **Multi-Factor** — composite score from momentum + value + quality.
5. **Risk Parity** — equal risk contribution across assets.
6. **Sector Rotation** — rotate into top-momentum sectors.

The parameter schema is returned by each strategy's `get_parameter_schema()` — **render the form dynamically** from this schema (type: int/float/str, min/max, options). Don't hard-code forms.

---

## 7. Visual direction

- **Aesthetic:** Linear-meets-Bloomberg. Calm, dense, precise. Not playful.
- **Theme:** ship dark-first (default), light mode as a first-class alternative. Users keep dashboards open all day.
- **Palette:**
  - Background: near-black (`#0B0D10`) / paper (`#FAFAF9`).
  - Accent: single teal/indigo for CTAs.
  - Semantic: green/red for P&L (colour-blind-safe: use `#00B37E` / `#E5484D` and reinforce with arrows).
- **Typography:** `Inter` or `Geist` for UI, `JetBrains Mono` for numbers and tables. Tabular-nums everywhere P&L, prices, or percentages appear.
- **Density:** three modes (compact / default / cozy). Tables default to compact.
- **Motion:** minimal. Chart panning/zoom animated; page transitions instant. No gratuitous hover effects.
- **Iconography:** Lucide.
- **Charts:** TradingView Lightweight Charts for OHLC; Recharts or Visx for metric/equity/allocation charts. Consistent axis, gridline, and tooltip styling across both.

---

## 8. Tech constraints & expectations

- **Stack:** Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui + TanStack Query (data fetching) + Zustand (light client state).
- **Auth:** none today — design with a slot for auth (email/SSO) but do not block launch on it. Gate mutations (run backtest, save settings) behind a future auth wall.
- **Deployment:** frontend deploys as a separate Railway service (or Vercel). Backend URL comes from `NEXT_PUBLIC_API_BASE_URL`.
- **CORS:** backend reads `CORS_ORIGINS` env var — design assuming the frontend origin is whitelisted.
- **Responsiveness:** desktop-first (1440 primary, 1920 tested). Tablet acceptable; **mobile is out of scope for v1** beyond a read-only Overview.
- **Accessibility:** WCAG 2.2 AA. All charts need a table view fallback and keyboard focus.
- **Performance budgets:** first paint < 1.5 s on fast 3G; chart page interactive < 3 s; 60 fps chart pan/zoom.

---

## 9. Deliverables we need from design

Produce in this order. Do not skip to high-fidelity before we sign off on the low-fi.

1. **Low-fi wireframes** for the 8 screens in §4 (desktop 1440). Focus on layout and density, not colour.
2. **Design system tokens** — colour (dark + light), typography scale, spacing, radius, shadow, motion. Exported as a Tailwind theme + a JSON token file.
3. **Component library** in shadcn/ui style, covering: Button, Input, Select, Combobox, Slider, Table (sortable + virtualised), Tabs, Cards, Toast, Dialog, Sheet, KPI cards, Chart wrapper, Form field, Empty state, Skeleton, Badge (P&L, status, sentiment), Nav sidebar, Command palette.
4. **High-fidelity mocks** of: Overview, Market symbol page, Strategies list + detail, Backtest run + results, Portfolio, AI/Intel.
5. **Empty, loading, and error states** for every screen above.
6. **Interactive Figma prototype** covering the primary researcher flow (§2.A): market → factors → strategy → backtest → results.
7. **Motion spec** — durations, easing, and a short list of where motion is and is not used.

---

## 10. Out of scope for v1

Explicitly **not** designing for these yet — note them but don't spend time:

- Live order placement UI (read-only portfolio + strategy monitoring only).
- Mobile-native apps.
- Multi-tenant / team management.
- Algorithmic strategy visual builder (drag-and-drop nodes).
- Chat-with-your-portfolio LLM chat UI beyond the sentiment / market-analysis card.

---

## 11. Open questions (please flag in your proposal)

- Should the command palette (⌘K) drive navigation only, or also actions ("run last backtest", "add AAPL to watchlist")?
- Is dark or light the expected default for our trader audience? (Design both; recommend one.)
- Backtest compare: up to how many runs at once (proposed 3)?
- How much visual weight should AI get on the Overview screen — a full panel, or just a ribbon?

---

## 12. References worth studying

- **Linear** — density, keyboard affordances, command palette.
- **Vercel dashboard** — empty states, nav, status dots.
- **TradingView** — chart interactions and indicator UX.
- **Numerai / QuantConnect** — how backtest results are presented.
- **Bloomberg Terminal** — information density ceiling (don't copy the colours).

---

**Single-sentence summary for whoever opens this cold:** design a dark-first, keyboard-friendly quant research and monitoring dashboard with eight top-level sections, built on a Next.js + Tailwind + shadcn/ui stack, backed by a FastAPI at `/api/*` plus a future WebSocket at `/ws/*`, and optimised for a researcher who wants to go from idea to backtest to decision in under ten minutes.
