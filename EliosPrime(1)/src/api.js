/* ----------------------------------------------------------------------------
 * src/api.js — data layer
 *
 * This is the single place to swap mocks for real endpoints. Every function
 * returns a Promise that resolves with shaped data. The screens don't care
 * whether it's a fetch() or an in-memory mock.
 *
 * To connect a real backend:
 *   1. Set window.API_BASE to your API root (e.g. "/api" or "https://...")
 *   2. Replace each `return MOCK_X` with `return _get('/path')`
 *   3. Keep the return shapes identical so screens keep rendering.
 * -------------------------------------------------------------------------- */

(function(){
  const API_BASE = (typeof window !== 'undefined' && window.API_BASE) || '';

  async function _get(path) {
    const r = await fetch(API_BASE + path, { credentials: 'include' });
    if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
    return r.json();
  }
  async function _post(path, body) {
    const r = await fetch(API_BASE + path, {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body || {}),
    });
    if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
    return r.json();
  }

  // Small helper: simulate network latency so loading states are visible.
  const delay = (ms) => new Promise(res => setTimeout(res, ms));

  // ── MOCKS ─────────────────────────────────────────────────────────────────

  const MOCK_OVERVIEW = {
    asOf: '2026-04-24T16:00:00Z',
    kpis: {
      portfolioValue: 1281430,
      dailyPnl: 18340,
      dailyPnlPct: 1.45,
      openPositions: 23,
      sharpe: 1.84,
      cashPct: 12.4,
      grossExposure: 1.28,
      netExposure: 0.92,
    },
    equityCurve: Array.from({ length: 90 }, (_, i) => ({
      t: new Date(2026, 0, 25 + i).toISOString().slice(0,10),
      v: 1000000 + i * 2800 + Math.sin(i / 4) * 18000 + Math.sin(i / 11) * 30000,
    })),
    topMovers: [
      { sym: 'NVDA', name: 'NVIDIA',       chg:  3.21, px: 928.40, w: 0.082 },
      { sym: 'AAPL', name: 'Apple',        chg:  1.84, px: 218.75, w: 0.067 },
      { sym: 'MSFT', name: 'Microsoft',    chg:  1.12, px: 441.20, w: 0.061 },
      { sym: 'GOOGL',name: 'Alphabet',     chg:  0.94, px: 174.30, w: 0.053 },
      { sym: 'META', name: 'Meta',         chg: -0.62, px: 512.80, w: 0.049 },
      { sym: 'TSLA', name: 'Tesla',        chg: -1.48, px: 178.22, w: 0.042 },
      { sym: 'AMD',  name: 'AMD',          chg: -2.17, px: 162.50, w: 0.038 },
    ],
    activeStrategies: [
      { name: 'Momentum 12-1',        status: 'live',    pnl:  9420, sharpe: 1.92, dd: -4.1 },
      { name: 'Value Composite',      status: 'live',    pnl:  4180, sharpe: 1.31, dd: -6.8 },
      { name: 'Low-Vol Defensive',    status: 'paused',  pnl:  2240, sharpe: 0.88, dd: -2.3 },
      { name: 'Mean-Reversion SPX',   status: 'backtest',pnl:  -320, sharpe: 0.42, dd: -8.1 },
    ],
    alerts: [
      { level: 'warn', when: '09:42', text: 'NVDA exceeded 8% weight cap' },
      { level: 'info', when: '09:15', text: 'Momentum 12-1 rebalance queued for 15:55' },
      { level: 'ok',   when: '08:30', text: 'Market open — all strategies armed' },
    ],
    aiBrief: 'Risk on. Semis leading (NVDA +3.2%, SMH +1.8%) on capex beat from hyperscalers. Breadth improving — 62% of S&P up. Your book is +1.45% vs SPX +0.9%; alpha from semis overweight. Watch for 13:30 ET Fed minutes.',
  };

  const MOCK_POSITIONS = [
    { sym:'NVDA', qty:  140, avg: 812.40, px: 928.40, mv: 129976, chg:  3.21, pnl: 16240, pnlPct: 14.26, w: 0.082 },
    { sym:'AAPL', qty:  400, avg: 198.20, px: 218.75, mv:  87500, chg:  1.84, pnl:  8220, pnlPct: 10.37, w: 0.067 },
    { sym:'MSFT', qty:  180, avg: 402.10, px: 441.20, mv:  79416, chg:  1.12, pnl:  7038, pnlPct:  9.72, w: 0.061 },
    { sym:'GOOGL',qty:  400, avg: 162.50, px: 174.30, mv:  69720, chg:  0.94, pnl:  4720, pnlPct:  7.26, w: 0.053 },
    { sym:'META', qty:  120, avg: 489.60, px: 512.80, mv:  61536, chg: -0.62, pnl:  2784, pnlPct:  4.74, w: 0.049 },
    { sym:'TSLA', qty:  300, avg: 195.40, px: 178.22, mv:  53466, chg: -1.48, pnl: -5154, pnlPct: -8.79, w: 0.042 },
    { sym:'AMD',  qty:  290, avg: 175.20, px: 162.50, mv:  47125, chg: -2.17, pnl: -3683, pnlPct: -7.25, w: 0.038 },
    { sym:'AMZN', qty:  240, avg: 172.80, px: 189.40, mv:  45456, chg:  0.31, pnl:  3984, pnlPct:  9.61, w: 0.035 },
    { sym:'SPY',  qty:  100, avg: 510.20, px: 525.60, mv:  52560, chg:  0.88, pnl:  1540, pnlPct:  3.02, w: 0.041 },
    { sym:'QQQ',  qty:  120, avg: 438.40, px: 462.20, mv:  55464, chg:  1.04, pnl:  2856, pnlPct:  5.43, w: 0.043 },
    { sym:'IWM',  qty:   80, avg: 212.50, px: 209.80, mv:  16784, chg: -0.42, pnl:  -216, pnlPct: -1.27, w: 0.013 },
  ];

  const MOCK_SYMBOL = {
    sym: 'AAPL',
    name: 'Apple Inc.',
    sector: 'Technology',
    industry: 'Consumer Electronics',
    px: 218.75,
    chg: 1.84,
    chgPct: 0.85,
    dayLow: 216.90,
    dayHigh: 219.80,
    y52Low: 164.08,
    y52High: 237.23,
    mcap: 3.38e12,
    pe: 32.4,
    pb: 51.2,
    ps: 8.6,
    div: 1.04,
    divYield: 0.48,
    eps: 6.75,
    rev: 385.6e9,
    candles: Array.from({ length: 120 }, (_, i) => {
      const base = 180 + i * 0.3 + Math.sin(i / 6) * 8;
      const o = base + Math.sin(i / 2) * 1.2;
      const c = o + (Math.random() - 0.5) * 2.5;
      return {
        t: new Date(2025, 11, 1 + i).toISOString().slice(0,10),
        o, c, h: Math.max(o,c) + Math.random()*1.8, l: Math.min(o,c) - Math.random()*1.8,
        v: Math.round(40e6 + Math.random() * 30e6),
      };
    }),
    news: [
      { t: '08:02', src: 'Bloomberg',    head: 'Apple Services Growth Reaccelerates on India Rollout' },
      { t: '07:48', src: 'Reuters',      head: 'Analysts Raise AAPL PT to $240 Ahead of Q2 Print' },
      { t: 'Apr 23',src: 'WSJ',          head: 'Vision Pro 2 Rumored for Fall; Cheaper SKU Eyed' },
      { t: 'Apr 22',src: 'The Verge',    head: 'iPad Pro Refresh With M4 Chips Arrives May 14' },
    ],
  };

  const MOCK_FACTORS = [
    { name:'Momentum 12-1',      cat:'Momentum',  ic: 0.084, ir: 1.92, t:  6.1, cov: 4820, note:'Classic 12-month return ex last month' },
    { name:'Short-term reversal',cat:'Reversal',  ic:-0.052, ir:-0.88, t: -3.4, cov: 4820, note:'5-day reversal, liquid universe' },
    { name:'Value composite',    cat:'Value',     ic: 0.061, ir: 1.31, t:  4.2, cov: 4510, note:'B/P, E/P, CF/P z-score blend' },
    { name:'Profitability',      cat:'Quality',   ic: 0.042, ir: 0.95, t:  2.8, cov: 4620, note:'Gross profits to assets' },
    { name:'Low volatility',     cat:'Risk',      ic: 0.038, ir: 0.72, t:  2.1, cov: 4820, note:'60-day realized vol, inverted' },
    { name:'Earnings revision',  cat:'Estimate',  ic: 0.071, ir: 1.48, t:  5.0, cov: 3980, note:'4w change in FY1 EPS estimates' },
    { name:'Analyst dispersion', cat:'Estimate',  ic:-0.029, ir:-0.44, t: -1.6, cov: 3980, note:'std / mean of analyst estimates' },
    { name:'Asset growth',       cat:'Investment',ic:-0.034, ir:-0.68, t: -2.0, cov: 4620, note:'1y change in total assets' },
    { name:'Accruals',           cat:'Quality',   ic:-0.041, ir:-0.82, t: -2.5, cov: 4380, note:'Sloan (1996) definition' },
    { name:'Size',               cat:'Size',      ic:-0.018, ir:-0.31, t: -1.1, cov: 4820, note:'log market cap, inverted' },
  ];

  const MOCK_STRATEGIES = [
    { name:'Momentum 12-1',      tag:'Long-only', universe:'S&P 500', sharpe: 1.92, cagr: 14.8, dd: -12.4, status:'live',     rebalance:'Monthly' },
    { name:'Value Composite',    tag:'Long-only', universe:'Russell 1000', sharpe: 1.31, cagr: 11.2, dd: -18.6, status:'live', rebalance:'Monthly' },
    { name:'Low-Vol Defensive',  tag:'Long-only', universe:'S&P 500', sharpe: 0.88, cagr:  7.4, dd:  -9.8, status:'paused',    rebalance:'Monthly' },
    { name:'Mean-Reversion SPX', tag:'Long/Short',universe:'S&P 500', sharpe: 1.46, cagr: 12.1, dd: -14.2, status:'backtest',  rebalance:'Weekly' },
    { name:'Quality Growth',     tag:'Long-only', universe:'Nasdaq 100', sharpe: 1.58, cagr: 16.4, dd: -15.1, status:'draft',   rebalance:'Quarterly' },
    { name:'Sector Rotation',    tag:'Long-only', universe:'SPDR Sectors', sharpe: 1.22, cagr:  9.6, dd: -11.8, status:'live', rebalance:'Monthly' },
  ];

  const MOCK_BACKTESTS = [
    { id:'bt-0428', strategy:'Momentum 12-1',    range:'2015-01-01 → 2025-12-31', sharpe: 1.92, cagr: 14.8, dd: -12.4, winRate: 0.58, trades: 1842, ran: '2 min ago',  status:'done' },
    { id:'bt-0427', strategy:'Value Composite',  range:'2015-01-01 → 2025-12-31', sharpe: 1.31, cagr: 11.2, dd: -18.6, winRate: 0.54, trades: 1210, ran: '18 min ago', status:'done' },
    { id:'bt-0426', strategy:'Mean-Reversion SPX',range:'2018-01-01 → 2025-12-31',sharpe: 1.46, cagr: 12.1, dd: -14.2, winRate: 0.61, trades: 3480, ran: '1 hr ago',   status:'done' },
    { id:'bt-0425', strategy:'Quality Growth',   range:'2015-01-01 → 2025-12-31', sharpe: 1.58, cagr: 16.4, dd: -15.1, winRate: 0.56, trades: 1640, ran: 'Yesterday',  status:'done' },
    { id:'bt-0424', strategy:'Sector Rotation',  range:'2015-01-01 → 2025-12-31', sharpe: 1.22, cagr:  9.6, dd: -11.8, winRate: 0.52, trades:  890, ran: 'Yesterday',  status:'done' },
    { id:'bt-0423', strategy:'Low-Vol Defensive',range:'2015-01-01 → 2025-12-31', sharpe: 0.88, cagr:  7.4, dd:  -9.8, winRate: 0.55, trades:  710, ran: '2 days ago', status:'done' },
  ];

  const MOCK_NEWS = [
    { t:'09:42', src:'Bloomberg',   sym:'NVDA', sent:'pos',  head:'NVIDIA Hits New High as Hyperscalers Lift Capex Guide' },
    { t:'09:15', src:'Reuters',     sym:'AAPL', sent:'pos',  head:'Apple Services Growth Reaccelerates on India Rollout' },
    { t:'08:58', src:'WSJ',         sym:'TSLA', sent:'neg',  head:'Tesla Margins Under Pressure as Price Cuts Continue' },
    { t:'08:30', src:'CNBC',        sym:'SPX',  sent:'neu',  head:'Futures Drift Ahead of Fed Minutes at 1:30pm ET' },
    { t:'08:02', src:'FT',          sym:'META', sent:'neu',  head:'Meta AI Spend Debated Ahead of Q2 Print' },
    { t:'07:48', src:'Bloomberg',   sym:'MSFT', sent:'pos',  head:'Microsoft Azure AI Revenue Growth Pacing Above Street' },
  ];

  // ── PUBLIC API ────────────────────────────────────────────────────────────

  const api = {
    fetchOverview:   async () => { await delay(200); /* TODO: return _get('/overview'); */ return MOCK_OVERVIEW; },
    fetchPositions:  async () => { await delay(180); /* TODO: return _get('/positions'); */ return MOCK_POSITIONS; },
    fetchSymbol:     async (sym='AAPL') => { await delay(250); /* TODO: return _get(`/symbol/${sym}`); */ return { ...MOCK_SYMBOL, sym }; },
    fetchFactors:    async () => { await delay(220); /* TODO: return _get('/factors'); */ return MOCK_FACTORS; },
    fetchStrategies: async () => { await delay(200); /* TODO: return _get('/strategies'); */ return MOCK_STRATEGIES; },
    fetchBacktests:  async () => { await delay(240); /* TODO: return _get('/backtests'); */ return MOCK_BACKTESTS; },
    fetchNews:       async () => { await delay(180); /* TODO: return _get('/news'); */ return MOCK_NEWS; },
    runBacktest:     async (cfg) => { await delay(1200); /* TODO: return _post('/backtests/run', cfg); */ return { id:'bt-0429', ...cfg, status:'queued' }; },
    askMarket:       async (prompt) => { await delay(900); /* TODO: return _post('/ai/ask', {prompt}); */
      return { answer: 'Semis led today (NVDA +3.2%, SMH +1.8%) on capex guide-up from hyperscalers. Your Momentum 12-1 book captured most of this via NVDA overweight (+14.3% contrib). Watch Fed minutes at 13:30 ET.' };
    },
  };

  window.api = api;
})();
