/* src/primitives.jsx — Topbar, PillNav, Tile, KPI, Chart, Badge, helpers */

const { useState, useMemo, useEffect, useRef } = React;

/* ── Hooks ──────────────────────────────────────────────────────────────── */
function useApi(fn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    let alive = true;
    setLoading(true); setError(null);
    Promise.resolve()
      .then(() => fn())
      .then(d => { if (alive) { setData(d); setLoading(false); } })
      .catch(e => { if (alive) { setError(e); setLoading(false); } });
    return () => { alive = false; };
  // eslint-disable-next-line
  }, deps);
  const refetch = () => { /* consumer can pass a state bump */ };
  return { data, loading, error, refetch };
}

/* ── Formatters ─────────────────────────────────────────────────────────── */
const fmt = {
  usd: n => n == null ? '—' : (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 0 }),
  usdPrecise: n => n == null ? '—' : (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  pct: n => n == null ? '—' : (n > 0 ? '+' : '') + n.toFixed(2) + '%',
  num: n => n == null ? '—' : n.toLocaleString('en-US'),
  dec: (n, d=2) => n == null ? '—' : n.toFixed(d),
  big: n => {
    if (n == null) return '—';
    if (Math.abs(n) >= 1e12) return (n/1e12).toFixed(2) + 'T';
    if (Math.abs(n) >= 1e9)  return (n/1e9).toFixed(2) + 'B';
    if (Math.abs(n) >= 1e6)  return (n/1e6).toFixed(2) + 'M';
    if (Math.abs(n) >= 1e3)  return (n/1e3).toFixed(1) + 'K';
    return n.toFixed(2);
  },
  signed: n => (n > 0 ? '+' : '') + n.toLocaleString('en-US'),
};

/* ── Topbar ─────────────────────────────────────────────────────────────── */
const NAV = ['Overview', 'Research', 'Execution', 'Settings'];

function PillNav({ active, setActive }) {
  return (
    <div className="pillnav">
      {NAV.map(n => (
        <div
          key={n}
          className={`pill ${active === n ? 'active' : ''}`}
          onClick={() => setActive(n)}
        >{n}</div>
      ))}
    </div>
  );
}

function Topbar({ active, setActive }) {
  return (
    <div className="topbar">
      <div className="logo">E</div>
      <div className="brand">EliosPrime</div>
      <PillNav active={active} setActive={setActive} />
      <div className="search">
        <span className="i">⌕</span>
        <span className="q">Search symbols, strategies, runs…</span>
        <span className="kbd">⌘K</span>
      </div>
      <div className="chip"><span className="dot" /> Live · NYSE</div>
      <div className="avatar">EC</div>
    </div>
  );
}

/* ── Tile ───────────────────────────────────────────────────────────────── */
function Tile({ title, sub, right, className = '', style, children }) {
  return (
    <div className={`tile ${className}`} style={style}>
      {(title || right) && (
        <div className="tile-head">
          {title ? <div className="tile-title">{title}</div> : null}
          {sub ? <div className="tile-sub">{sub}</div> : null}
          {right ? <div className="tile-right">{right}</div> : null}
        </div>
      )}
      {children}
    </div>
  );
}

/* ── KPI ────────────────────────────────────────────────────────────────── */
function KPI({ label, value, delta, deltaPct, positive, spark, hero }) {
  const isUp = positive === true || (positive == null && (delta||0) >= 0);
  return (
    <div className={`kpi-card ${hero ? 'hero' : ''}`}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {delta != null && (
        <div className={`kpi-delta ${isUp ? 'pos' : 'neg'}`}>
          {isUp ? '▲' : '▼'} {delta}{deltaPct != null ? <span className="muted" style={{marginLeft:4}}>({deltaPct})</span> : null}
        </div>
      )}
      {spark && <div className="kpi-spark">{spark}</div>}
    </div>
  );
}

/* ── Chart (line + area, normalized to 0..100 viewport) ─────────────────── */
function LineChart({ series, accent = true, height = 240, axes = true, zeroLine = false }) {
  const { path, fill, min, max, first, last } = useMemo(() => {
    const vals = series.map(p => p.v);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const range = max - min || 1;
    const n = series.length;
    const pts = series.map((p, i) => {
      const x = (i / (n - 1)) * 100;
      const y = 100 - ((p.v - min) / range) * 96 - 2;
      return [x, y];
    });
    const path = pts.map((p, i) => (i === 0 ? 'M' : 'L') + ' ' + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join(' ');
    const fill = path + ` L 100 100 L 0 100 Z`;
    return { path, fill, min, max, first: series[0], last: series[n-1] };
  }, [series]);

  const up = last && first && last.v >= first.v;

  return (
    <div className="chart" style={{ height }}>
      {axes && (
        <>
          <div className="axis tl">{fmt.usd(max)}</div>
          <div className="axis bl">{fmt.usd(min)}</div>
          <div className="axis tr">{last ? fmt.usd(last.v) : ''}</div>
          <div className="axis br">{last ? last.t : ''}</div>
        </>
      )}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={fill}
          fill={accent ? 'var(--page-accent-soft)' : 'rgba(29,29,31,0.06)'}
        />
        <path d={path}
          fill="none"
          stroke={accent ? 'var(--page-accent)' : (up ? 'var(--pos)' : 'var(--neg)')}
          strokeWidth="1"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

/* ── Sparkline (tiny, in KPI) ──────────────────────────────────────────── */
function Spark({ values, positive = true, height = 28 }) {
  const path = useMemo(() => {
    const min = Math.min(...values), max = Math.max(...values), r = max - min || 1;
    return values.map((v, i) => {
      const x = (i / (values.length - 1)) * 100;
      const y = 100 - ((v - min) / r) * 90 - 5;
      return (i === 0 ? 'M' : 'L') + ' ' + x.toFixed(1) + ' ' + y.toFixed(1);
    }).join(' ');
  }, [values]);
  return (
    <svg width="100%" height={height} viewBox="0 0 100 100" preserveAspectRatio="none" style={{display:'block'}}>
      <path d={path} fill="none" stroke={positive ? 'var(--pos)' : 'var(--neg)'} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* ── Candle chart (Market) ──────────────────────────────────────────────── */
function Candles({ data, accent = true, height = 320 }) {
  const { candles, maxV, minV } = useMemo(() => {
    const maxV = Math.max(...data.map(c => c.h));
    const minV = Math.min(...data.map(c => c.l));
    const range = maxV - minV || 1;
    const n = data.length;
    const w = 100 / n;
    return {
      candles: data.map((c, i) => {
        const x = i * w + w * 0.15;
        const cw = w * 0.7;
        const scale = v => 100 - ((v - minV) / range) * 92 - 4;
        const up = c.c >= c.o;
        return { x, cw, up, hy: scale(c.h), ly: scale(c.l), oy: scale(c.o), cy: scale(c.c) };
      }),
      maxV, minV,
    };
  }, [data]);
  return (
    <div className="chart" style={{ height }}>
      <div className="axis tl">{fmt.usdPrecise(maxV)}</div>
      <div className="axis bl">{fmt.usdPrecise(minV)}</div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {candles.map((c, i) => (
          <g key={i}>
            <line x1={c.x + c.cw/2} x2={c.x + c.cw/2} y1={c.hy} y2={c.ly}
              stroke={c.up ? 'var(--pos)' : 'var(--neg)'} strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
            <rect x={c.x} y={Math.min(c.oy, c.cy)} width={c.cw} height={Math.max(0.5, Math.abs(c.cy - c.oy))}
              fill={c.up ? 'var(--pos)' : 'var(--neg)'} opacity={c.up ? 0.9 : 0.9} />
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ── Deck bar (workspace tabs inside a screen) ──────────────────────────── */
function DeckBar({ tabs, active, setActive }) {
  return (
    <div className="seg" style={{ marginTop: 10 }}>
      {tabs.map(t => (
        <div key={t} className={`opt ${active === t ? 'active' : ''}`} onClick={() => setActive(t)}>{t}</div>
      ))}
    </div>
  );
}

/* ── States ─────────────────────────────────────────────────────────────── */
function Loading({ label = 'Loading…' }) {
  return (
    <div className="state loading">
      <div className="spinner" />
      <div className="state-title">{label}</div>
    </div>
  );
}
function Empty({ title = 'No data yet', sub, action }) {
  return (
    <div className="state">
      <div className="state-glyph">∅</div>
      <div className="state-title">{title}</div>
      {sub && <div className="state-sub">{sub}</div>}
      {action}
    </div>
  );
}
function ErrorState({ title = 'Something went wrong', sub, onRetry }) {
  return (
    <div className="state error">
      <div className="state-glyph">!</div>
      <div className="state-title">{title}</div>
      {sub && <div className="state-sub">{sub}</div>}
      {onRetry && <button className="btn sm ghost" onClick={onRetry}>Retry</button>}
    </div>
  );
}

/* ── Badge ──────────────────────────────────────────────────────────────── */
function Badge({ tone = '', children }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

/* ── Export ─────────────────────────────────────────────────────────────── */
Object.assign(window, {
  useApi, fmt, NAV,
  Topbar, PillNav, Tile, KPI, Badge,
  LineChart, Spark, Candles,
  DeckBar, Loading, Empty, ErrorState,
});
