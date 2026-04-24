/* src/screens/portfolio.jsx — Positions / Allocation / Risk / Attribution */

(function() {
  const { useState } = React;

  function PortfolioScreen({ tweaks }) {
    const [deck, setDeck] = useState('Positions');
    const { data: positions = [], loading, error } = window.useApi(() => window.api.fetchPositions(), []);
    const { data: overview } = window.useApi(() => window.api.fetchOverview(), []);

    return (
      <>
        <window.DeckBar tabs={['Positions','Allocation','Risk','Attribution']} active={deck} setActive={setDeck} />
        {loading && <window.Loading label="Loading positions…" />}
        {error && <window.ErrorState />}
        {!loading && !error && deck === 'Positions' && <Positions rows={positions} />}
        {!loading && !error && deck === 'Allocation' && <Allocation rows={positions} />}
        {!loading && !error && deck === 'Risk' && <Risk equity={overview?.equityCurve} />}
        {!loading && !error && deck === 'Attribution' && <Attribution rows={positions} />}
      </>
    );
  }

  function Positions({ rows }) {
    const totalMv = rows.reduce((s, r) => s + r.mv, 0);
    const totalPnl = rows.reduce((s, r) => s + r.pnl, 0);
    return (
      <>
        <div className="kpi-row" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          <window.KPI hero label="Total market value" value={window.fmt.usd(totalMv)} />
          <window.KPI label="Total P&L" value={(totalPnl>=0?'+':'') + window.fmt.usd(totalPnl)} delta={`${((totalPnl/totalMv)*100).toFixed(2)}%`} positive={totalPnl>=0} />
          <window.KPI label="Positions" value={rows.length} />
          <window.KPI label="Cash" value={window.fmt.usd(158330)} delta="12.4%" />
        </div>
        <window.Tile title="Holdings" sub={`${rows.length} positions`} style={{ marginTop: 14 }}>
          <table className="dtable">
            <thead><tr>
              <th>Symbol</th>
              <th className="num">Qty</th>
              <th className="num">Avg cost</th>
              <th className="num">Last</th>
              <th className="num">Day %</th>
              <th className="num">Mkt Value</th>
              <th className="num">P&L</th>
              <th className="num">P&L %</th>
              <th className="num">Weight</th>
              <th></th>
            </tr></thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.sym}>
                  <td className="sym">{r.sym}</td>
                  <td className="num mono">{r.qty}</td>
                  <td className="num mono">${r.avg.toFixed(2)}</td>
                  <td className="num mono">${r.px.toFixed(2)}</td>
                  <td className="num mono" style={{ color: r.chg >= 0 ? 'var(--pos)' : 'var(--neg)' }}>{r.chg >= 0 ? '+' : ''}{r.chg.toFixed(2)}%</td>
                  <td className="num mono">{window.fmt.usd(r.mv)}</td>
                  <td className="num mono" style={{ color: r.pnl >= 0 ? 'var(--pos)' : 'var(--neg)' }}>{r.pnl >= 0 ? '+' : ''}{window.fmt.usd(r.pnl)}</td>
                  <td className="num mono" style={{ color: r.pnl >= 0 ? 'var(--pos)' : 'var(--neg)' }}>{r.pnlPct >= 0 ? '+' : ''}{r.pnlPct.toFixed(2)}%</td>
                  <td className="num mono">{(r.w * 100).toFixed(1)}%</td>
                  <td><button className="btn sm ghost">⋯</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </window.Tile>
      </>
    );
  }

  function Allocation({ rows }) {
    // Simple treemap-ish grid
    const total = rows.reduce((s, r) => s + r.mv, 0);
    return (
      <div className="grid cols-12" style={{ marginTop: 14 }}>
        <window.Tile title="Allocation map" sub="by position" className="span-8 hero">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(12, 1fr)',
            gridAutoRows: '56px',
            gap: 4,
            marginTop: 6,
          }}>
            {rows.map((r, i) => {
              const span = Math.max(2, Math.round((r.mv / total) * 40));
              const row = Math.max(1, Math.round((r.mv / total) * 14));
              return (
                <div key={r.sym} style={{
                  gridColumn: `span ${Math.min(span, 6)}`,
                  gridRow: `span ${Math.min(row, 3)}`,
                  background: r.chg >= 0 ? `rgba(10,135,84,${0.15 + Math.abs(r.chg) * 0.08})` : `rgba(208,52,44,${0.15 + Math.abs(r.chg) * 0.08})`,
                  border: '1px solid var(--stroke-2)',
                  borderRadius: 8,
                  padding: 10,
                  display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{r.sym}</div>
                    <div style={{ fontSize: 10, color: 'var(--ink-4)' }}>{(r.w * 100).toFixed(1)}%</div>
                  </div>
                  <div className="mono" style={{ fontSize: 11, color: r.chg >= 0 ? 'var(--pos)' : 'var(--neg)', fontWeight: 500 }}>
                    {r.chg >= 0 ? '+' : ''}{r.chg.toFixed(2)}%
                  </div>
                </div>
              );
            })}
          </div>
        </window.Tile>
        <div className="span-4" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <window.Tile title="By sector">
            {[
              { sec:'Technology', w:0.34, chg: 1.84 },
              { sec:'Consumer Disc.', w:0.16, chg:-0.42 },
              { sec:'Financials', w:0.14, chg: 0.31 },
              { sec:'Health Care', w:0.11, chg: 0.62 },
              { sec:'Industrials', w:0.09, chg: 0.18 },
              { sec:'Other', w:0.16, chg: 0.24 },
            ].map(row => (
              <div key={row.sec} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0' }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--page-accent)', opacity: row.w * 2 }} />
                <span style={{ flex: 1, fontSize: 11.5 }}>{row.sec}</span>
                <span className="mono" style={{ fontSize: 11.5, fontWeight: 500 }}>{(row.w * 100).toFixed(1)}%</span>
              </div>
            ))}
          </window.Tile>
          <window.Tile title="By strategy">
            {[
              ['Momentum 12-1', 0.48],
              ['Value Composite', 0.28],
              ['Low-Vol Defensive', 0.12],
              ['Cash', 0.12],
            ].map(([s, w]) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0' }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--page-accent)', opacity: w * 2 }} />
                <span style={{ flex: 1, fontSize: 11.5 }}>{s}</span>
                <span className="mono" style={{ fontSize: 11.5, fontWeight: 500 }}>{(w * 100).toFixed(0)}%</span>
              </div>
            ))}
          </window.Tile>
        </div>
      </div>
    );
  }

  function Risk({ equity }) {
    return (
      <>
        <div className="kpi-row">
          <window.KPI hero label="VaR 95% (1d)" value="$24,180" delta="1.89% of book" positive={false} />
          <window.KPI label="CVaR 95%" value="$38,420" delta="3.00% of book" positive={false} />
          <window.KPI label="Gross Exposure" value="1.28×" delta="limit 2.0×" positive />
          <window.KPI label="Net Exposure" value="0.92×" delta="limit ±1.5×" positive />
        </div>
        <div className="grid cols-12" style={{ marginTop: 14 }}>
          <window.Tile title="Drawdown curve" className="span-8 hero">
            <div className="chart" style={{ height: 240 }}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M 0 5 L 10 5 L 14 40 L 20 25 L 26 50 L 32 20 L 38 60 L 44 35 L 50 10 L 58 80 L 64 55 L 72 30 L 78 70 L 84 40 L 92 15 L 100 8"
                  fill="rgba(208,52,44,0.15)" stroke="var(--neg)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
          </window.Tile>
          <window.Tile title="Risk limits" className="span-4">
            {[
              ['Max single name', 0.082, 0.10],
              ['Sector concentration', 0.34, 0.40],
              ['Gross exposure', 1.28, 2.0],
              ['Net exposure', 0.92, 1.5],
              ['Beta (SPX)', 0.82, 1.3],
            ].map(([l, curr, max]) => {
              const pct = curr / max;
              const color = pct > 0.85 ? 'var(--neg)' : pct > 0.65 ? 'var(--warn)' : 'var(--pos)';
              return (
                <div key={l} style={{ padding: '6px 0', borderBottom: '1px solid var(--stroke-3)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                    <span style={{ color: 'var(--ink-2)' }}>{l}</span>
                    <span className="mono">{curr.toFixed(2)} / {max.toFixed(2)}</span>
                  </div>
                  <div style={{ height: 4, background: 'var(--surface-3)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ width: (pct * 100) + '%', height: '100%', background: color }} />
                  </div>
                </div>
              );
            })}
          </window.Tile>
        </div>
      </>
    );
  }

  function Attribution({ rows }) {
    return (
      <window.Tile title="P&L attribution" sub="last 30 days" className="hero" style={{ marginTop: 14 }}>
        <table className="dtable">
          <thead><tr>
            <th>Source</th>
            <th className="num">Contribution</th>
            <th className="num">% of total</th>
            <th>Contribution bar</th>
          </tr></thead>
          <tbody>
            {[
              ['Momentum factor', 12420, 0.42],
              ['Sector: Technology', 8340, 0.28],
              ['Stock selection', 4810, 0.16],
              ['Value factor', 2190, 0.07],
              ['Cash drag', -620, -0.02],
              ['Transaction costs', -1140, -0.04],
              ['Slippage', -420, -0.01],
              ['FX', 180, 0.01],
            ].map(([src, v, pct]) => (
              <tr key={src}>
                <td>{src}</td>
                <td className="num mono" style={{ color: v >= 0 ? 'var(--pos)' : 'var(--neg)' }}>{v >= 0 ? '+' : ''}{window.fmt.usd(v)}</td>
                <td className="num mono">{(pct * 100).toFixed(1)}%</td>
                <td style={{ width: 240 }}>
                  <div style={{ position: 'relative', height: 10, background: 'var(--surface-3)', borderRadius: 5 }}>
                    <div style={{
                      position: 'absolute',
                      left: v >= 0 ? '50%' : undefined,
                      right: v < 0 ? '50%' : undefined,
                      top: 0, height: '100%',
                      width: (Math.abs(pct) * 120) + '%',
                      background: v >= 0 ? 'var(--pos)' : 'var(--neg)',
                      opacity: 0.7,
                      borderRadius: v >= 0 ? '0 5px 5px 0' : '5px 0 0 5px',
                    }} />
                    <div style={{ position: 'absolute', left: '50%', top: -2, height: 14, width: 1, background: 'var(--ink-4)' }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </window.Tile>
    );
  }

  Object.assign(window, { PortfolioScreen });
})();
