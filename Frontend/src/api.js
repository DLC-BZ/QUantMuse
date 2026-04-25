/* ----------------------------------------------------------------------------
 * src/api.js — data layer (wired to EliosQuant FastAPI)
 *
 * Same-origin deploy: the React app is served by the FastAPI instance at `/`,
 * so API_BASE defaults to '' and every call is a relative `/api/*` fetch.
 *
 * Each public window.api.* function preserves the shape the screens consume.
 * The adapt*() helpers translate backend payloads into that shape. Mock
 * constants at the bottom are used as last-resort fallbacks if an endpoint
 * is down so the UI degrades gracefully instead of going blank.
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

  // Wrap a call so a single endpoint failure never blanks the UI.
  async function _safe(promise, fallback) {
    try { return await promise; } catch (e) { console.warn('[api] falling back:', e.message); return fallback; }
  }

  // ── ADAPTERS ──────────────────────────────────────────────────────────────

  // Numeric coercion: screens call .toFixed() directly on many fields, so a
  // null/undefined/NaN value crashes the whole React tree (white screen). Use
  // _n() everywhere a numeric placeholder is needed.
  const _n = (x, fallback = 0) => (typeof x === 'number' && isFinite(x)) ? x : fallback;

  function synthEquityCurve(totalValue, days = 90) {
    // TODO: replace with GET /api/portfolio/equity once backend exposes it.
    const base = totalValue || 1_000_000;
    const start = new Date();
    start.setDate(start.getDate() - days);
    return Array.from({ length: days }, (_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      return {
        t: d.toISOString().slice(0, 10),
        v: base * (0.95 + (i / days) * 0.05 + Math.sin(i / 7) * 0.01),
      };
    });
  }

  function adaptOverview(portfolio, strategiesResp, aiResp) {
    const totalValue = portfolio?.total_value || 0;
    const cash = portfolio?.cash || 0;
    const dailyPnl = portfolio?.daily_pnl || 0;
    const positions = portfolio?.positions || [];
    const strategies = strategiesResp?.strategies || [];
    const brief = aiResp?.results?.analysis
      || aiResp?.results?.sentiment
      || (Array.isArray(aiResp?.results?.recommendations) ? aiResp.results.recommendations.join(' ') : '')
      || '';

    return {
      asOf: new Date().toISOString(),
      kpis: {
        portfolioValue: _n(totalValue),
        dailyPnl: _n(dailyPnl),
        dailyPnlPct: totalValue ? (dailyPnl / totalValue) * 100 : 0,
        openPositions: positions.length,
        sharpe: 0,            // TODO: backend portfolio Sharpe
        cashPct: totalValue ? (cash / totalValue) * 100 : 0,
        grossExposure: 0,     // TODO: backend exposure metrics
        netExposure: 0,
      },
      equityCurve: synthEquityCurve(totalValue),
      topMovers: positions
        .map(p => ({
          sym: p.symbol,
          name: p.symbol,
          chg: 0,                                             // TODO: day change
          px: _n(p.quantity ? p.value / p.quantity : 0),
          w: totalValue ? _n(p.value) / totalValue : 0,
        }))
        .sort((a, b) => (b.w || 0) - (a.w || 0))
        .slice(0, 7),
      activeStrategies: strategies.slice(0, 6).map(s => ({
        name: s.name,
        status: 'live',
        pnl: 0,
        sharpe: 0,
        dd: 0,
      })),
      alerts: [],
      aiBrief: brief,
    };
  }

  function adaptPositions(portfolio) {
    const totalValue = portfolio?.total_value || 0;
    return (portfolio?.positions || []).map(p => {
      const px = _n(p.quantity ? p.value / p.quantity : 0);
      const pnl = _n(p.pnl);
      return {
        sym: p.symbol,
        qty: _n(p.quantity),
        avg: 0,           // TODO: backend cost basis
        px,
        mv: _n(p.value),
        chg: 0,           // TODO: day change
        pnl,
        pnlPct: p.value ? (pnl / p.value) * 100 : 0,
        w: totalValue ? p.value / totalValue : 0,
      };
    });
  }

  function adaptSymbol(marketResp, sym) {
    const pts = marketResp?.data || [];
    const last = pts.length ? pts[pts.length - 1].price : 0;
    const prev = pts.length > 1 ? pts[pts.length - 2].price : last;
    const chg = _n(last - prev);
    const chgPct = prev ? _n((chg / prev) * 100) : 0;
    const prices = pts.map(p => p.price).filter(v => typeof v === 'number');
    const minP = prices.length ? Math.min(...prices) : 0;
    const maxP = prices.length ? Math.max(...prices) : 0;
    return {
      sym: marketResp?.symbol || sym,
      name: marketResp?.symbol || sym,
      sector: '—',
      industry: '—',
      px: _n(last),
      chg,
      chgPct,
      dayLow: _n(last),
      dayHigh: _n(last),
      y52Low: _n(minP),
      y52High: _n(maxP),
      mcap: 0,
      pe: 0, pb: 0, ps: 0, div: 0, divYield: 0, eps: 0, rev: 0,
      candles: pts.map(p => ({
        t: p.date,
        o: _n(p.price), c: _n(p.price), h: _n(p.price), l: _n(p.price),
        v: 0,
      })),
      news: [],
    };
  }

  const _FACTOR_CATS = {
    momentum: 'Momentum',
    value: 'Value',
    quality: 'Quality',
    size: 'Size',
    volatility: 'Risk',
    reversal: 'Reversal',
    growth: 'Growth',
  };
  function adaptFactors(resp) {
    const perf = resp?.results?.performance || {};
    return Object.entries(perf).map(([key, v]) => ({
      name: key[0].toUpperCase() + key.slice(1),
      cat: _FACTOR_CATS[key] || 'Factor',
      ic: _n(v?.ic),
      ir: _n(v?.ir),
      t: 0,
      cov: 0,
      note: '',
    }));
  }

  function adaptStrategies(resp) {
    return (resp?.strategies || []).map(s => ({
      name: s.name,
      tag: s.description || '',
      universe: '—',
      sharpe: 0,
      cagr: 0,
      dd: 0,
      status: 'live',
      rebalance: '—',
    }));
  }

  function adaptBacktestResult(resp, cfg) {
    const r = resp?.results || {};
    return {
      id: 'bt-' + Date.now().toString().slice(-4),
      strategy: cfg?.strategy_name || r.strategy_name || 'Strategy',
      range: (cfg?.start_date || '') + ' → ' + (cfg?.end_date || ''),
      sharpe: _n(r.sharpe_ratio),
      cagr: r.annualized_return != null ? _n(r.annualized_return * 100) : 0,
      dd: r.max_drawdown != null ? _n(r.max_drawdown * 100) : 0,
      winRate: _n(r.win_rate),
      trades: _n(r.total_trades),
      ran: 'just now',
      status: resp?.status === 'success' ? 'done' : 'queued',
      equityCurve: (r.equity_curve || []).map(p => ({ t: p.date, v: _n(p.value) })),
    };
  }

  // ── FALLBACK MOCKS (used only if an endpoint throws) ──────────────────────

  const MOCK_NEWS = [
    { t: '09:42', src: 'Bloomberg', sym: 'NVDA', sent: 'pos', head: 'NVIDIA Hits New High as Hyperscalers Lift Capex Guide' },
    { t: '09:15', src: 'Reuters',   sym: 'AAPL', sent: 'pos', head: 'Apple Services Growth Reaccelerates on India Rollout' },
    { t: '08:58', src: 'WSJ',       sym: 'TSLA', sent: 'neg', head: 'Tesla Margins Under Pressure as Price Cuts Continue' },
    { t: '08:30', src: 'CNBC',      sym: 'SPX',  sent: 'neu', head: 'Futures Drift Ahead of Fed Minutes at 1:30pm ET' },
  ];

  // ── CLIENT-SIDE STATE ─────────────────────────────────────────────────────
  // Backtest history has no backend endpoint yet; keep runs in memory.
  if (!window.__backtestHistory) window.__backtestHistory = [];

  // ── PUBLIC API ────────────────────────────────────────────────────────────

  const api = {
    async fetchOverview() {
      const [portfolio, strategies, ai] = await Promise.all([
        _safe(_get('/api/portfolio/status'), { total_value: 0, cash: 0, daily_pnl: 0, total_pnl: 0, positions: [] }),
        _safe(_get('/api/strategies'), { strategies: [] }),
        _safe(_post('/api/ai/analyze', { text: 'Summarize today\'s US equity market in two sentences.', analysis_type: 'market_analysis' }), { results: {} }),
      ]);
      return adaptOverview(portfolio, strategies, ai);
    },

    async fetchPositions() {
      const portfolio = await _get('/api/portfolio/status');
      return adaptPositions(portfolio);
    },

    async fetchSymbol(sym = 'AAPL') {
      const resp = await _get(`/api/market/data/${encodeURIComponent(sym)}?period=1y`);
      return adaptSymbol(resp, sym);
    },

    async fetchFactors() {
      const today = new Date();
      const end = today.toISOString().slice(0, 10);
      const start = new Date(today.getTime() - 365 * 24 * 3600 * 1000).toISOString().slice(0, 10);
      const resp = await _post('/api/factors/analyze', {
        symbols: ['SPY'],
        factors: ['momentum', 'value', 'quality'],
        start_date: start,
        end_date: end,
      });
      return adaptFactors(resp);
    },

    async fetchStrategies() {
      const resp = await _get('/api/strategies');
      return adaptStrategies(resp);
    },

    async fetchBacktests() {
      // No backend history endpoint yet; return runs made this session.
      return window.__backtestHistory.slice().reverse();
    },

    async fetchNews() {
      // No backend endpoint yet; return fallback.
      return MOCK_NEWS;
    },

    async runBacktest(cfg = {}) {
      const body = {
        strategy_config: {
          strategy_name: cfg.strategy_name || cfg.strategy || 'Momentum Strategy',
          symbols: cfg.symbols || ['SPY'],
          parameters: cfg.parameters || {},
          start_date: cfg.start_date || '2023-01-01',
          end_date: cfg.end_date || new Date().toISOString().slice(0, 10),
          initial_capital: cfg.initial_capital || 100000,
        },
        commission_rate: cfg.commission_rate ?? 0.001,
        rebalance_frequency: cfg.rebalance_frequency || 'daily',
      };
      const resp = await _post('/api/backtest/run', body);
      const result = adaptBacktestResult(resp, body.strategy_config);
      window.__backtestHistory.push(result);
      return result;
    },

    async askMarket(prompt) {
      const resp = await _post('/api/ai/analyze', { text: prompt, analysis_type: 'market_analysis' });
      const answer = resp?.results?.analysis
        || resp?.results?.sentiment
        || (Array.isArray(resp?.results?.recommendations) ? resp.results.recommendations.join('\n') : '')
        || '(no response)';
      return { answer };
    },
  };

  window.api = api;
})();
