# EliosPrime — Command Center

Trading research + portfolio command center. Front-end only — React via CDN, no build step.

## Quick start

Any static server will work. From the repo root:

```bash
# option 1 — python
python3 -m http.server 8000

# option 2 — node
npx serve .

# option 3 — just open index.html in a browser
```

Then visit `http://localhost:8000`.

## File map

```
index.html              entry point — loads React, Babel, all JSX
README.md               this file
tweaks-panel.jsx        reusable Tweaks shell (dev-only UI controls)
src/
  app.jsx               top-level App: routing, sub-nav, accent system
  primitives.jsx        Topbar, PillNav, Tile, KPI, Chart, Badge, etc
  api.js                data layer — swap mocks for real endpoints here
  styles.css            design tokens + all component CSS
  components/
    states.jsx          Loading / Empty / Error inline states
    table.jsx           DataTable with sortable columns, sticky headers
  screens/
    overview.jsx        Heads-up command center (hero chart + bento)
    market.jsx          Symbol explorer (charts, fundamentals, news)
    factors.jsx         Library / Screener / Correlation
    strategies.jsx      Library / Detail / Editor
    backtests.jsx       Run / Results / History / Compare
    portfolio.jsx       Positions / Allocation / Risk / Attribution
    ai.jsx              Sentiment / Commentary / News
    settings.jsx        API keys / Notifications / Risk limits / Appearance
```

## Architecture

### Routing
Top-level tabs: **Overview · Research · Execution · Settings**. Research and Execution have sub-tabs (Market/Factors/Strategies · Backtests/Portfolio/AI/Intel). Settings sub-tabs: API keys / Notifications / Risk limits / Appearance.

### Per-page accents
Each screen has a semantic color set on `#root[data-accent=...]` — hero tiles, charts, active pill, and sub-nav all pick it up via CSS variables `--page-accent`, `--page-accent-soft`, `--page-accent-ink`.

| Screen | Accent |
|---|---|
| Overview | indigo |
| Market | teal |
| Factors | amber |
| Strategies | violet |
| Backtests | sky |
| Portfolio | emerald |
| AI / Intel | rose |
| Settings | slate |

### Data layer
`src/api.js` is the single place that needs to change to connect real endpoints. Every function returns a Promise today with mock data. Replace each body with a `fetch()` call — the screens already handle loading / error / empty via the `useApi` hook.

```js
// src/api.js
export async function fetchOverview() {
  // TODO: replace with: return fetch('/api/overview').then(r => r.json());
  return MOCK_OVERVIEW;
}
```

### State handling
Screens call `const {data, loading, error} = useApi(api.fetchOverview)`. The `<Loading>`, `<Empty>`, `<Error>` components in `src/components/states.jsx` render inline when appropriate.

### Tweaks
Dev-only. Toggle with the Tweaks button in the preview host. Controls: density (compact/default/cozy), AI panel visibility, hero widget mode (chart/table/kpi), grid columns.

## Design system (quick reference)

- **Type**: SF Pro Text / Inter — 13px body, 11px caption, tabular-nums on numbers, JetBrains Mono on prices
- **Radii**: 8 / 12 / 16 / 22 / 28
- **Grid**: 12 col, 14px gap default (density-adjustable)
- **Colors**: greyscale base (`#F5F5F7` bg → `#1D1D1F` ink), semantic green `#00875A` / red `#D0342C` for P&L only
- **Shadows**: `0 1px 2px rgba(0,0,0,.04)` for cards, `0 4px 14px rgba(0,0,0,.06)` for floating

## Building on top

All components export onto `window.*` for cross-file access (no modules — CDN Babel limitation). To add a new screen:

1. Create `src/screens/myscreen.jsx`
2. End the file with `Object.assign(window, { MyScreen });`
3. Register in `app.jsx` screens map and NAV / subTabs
4. Add `<script type="text/babel" src="src/screens/myscreen.jsx"></script>` to `index.html`

## License

Private — EliosQuant internal.
