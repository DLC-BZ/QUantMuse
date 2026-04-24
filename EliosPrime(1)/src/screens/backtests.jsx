/* src/screens/backtests.jsx — Run / Results / History / Compare */

(function() {
  const { useState } = React;

  function BacktestsScreen({ tweaks }) {
    const [deck, setDeck] = useState('Results');
    const [selected, setSelected] = useState(null);
    const { data: backtests = [], loading, error } = window.useApi(() => window.api.fetchBacktests(), []);
    const { data: overview } = window.useApi(() => window.api.fetchOverview(), []);

    return (
      <>
        <window.DeckBar tabs={['Run','Results','History','Compare']} active={deck} setActive={setDeck} />
        {loading && <window.Loading label="Loading backtests…" />}
        {error && <window.ErrorState />}
        {!loading && !error && deck === 'Run' && <Run />}
        {!loading && !error && deck === 'Results' && <Results bt={selected || backtests[0]} equity={overview?.equityCurve} />}
        {!loading && !error && deck === 'History' && <History backtests={backtests} onOpen={(b) => { setSelected(b); setDeck('Results'); }} />}
        {!loading && !error && deck === 'Compare' && <Compare backtests={backtests} equity={overview?.equityCurve} />}
      </>
    );
  }

  function Run() {
    return (
      <div className="split narrow-right" style={{ marginTop: 14 }}>
        <window.Tile title="Configuration" className="hero">
          <div className="grid cols-2" style={{ marginTop: 0 }}>
            <div className="field"><label>Strategy</label><div className="input">Momentum 12-1</div></div>
            <div className="field"><label>Universe</label><div className="input">S&P 500</div></div>
            <div className="field"><label>Start date</label><div className="input mono">2015-01-01</div></div>
            <div className="field"><label>End date</label><div className="input mono">2025-12-31</div></div>
            <div className="field"><label>Rebalance</label><div className="input">Monthly · last trading day</div></div>
            <div className="field"><label>Initial capital</label><div className="input mono">$1,000,000</div></div>
            <div className="field"><label>Commission</label><div className="input mono">$0.005 / share</div></div>
            <div className="field"><label>Slippage</label><div className="input mono">5 bps</div></div>
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--stroke-2)' }}>
            <button className="btn accent">▶ Run backtest</button>
            <button className="btn ghost">Save config</button>
          </div>
        </window.Tile>
        <window.Tile title="Estimate">
          <div style={{ fontSize: 12, color: 'var(--ink-3)', lineHeight: 1.7 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Periods</span><span className="mono" style={{ color: 'var(--ink)' }}>2,770</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Rebalances</span><span className="mono" style={{ color: 'var(--ink)' }}>131</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Est. trades</span><span className="mono" style={{ color: 'var(--ink)' }}>1,800–2,000</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Est. runtime</span><span className="mono" style={{ color: 'var(--ink)' }}>~45 sec</span>
            </div>
          </div>
        </window.Tile>
      </div>
    );
  }

  function Results({ bt, equity }) {
    if (!bt) return <window.Empty title="No backtest result" sub="Run a backtest or pick from History." />;
    return (
      <>
        <div className="pagehead" style={{ marginTop: 14 }}>
          <h1 style={{ fontSize: 17 }}>{bt.strategy}</h1>
          <span className="sub mono">{bt.id} · {bt.range} · ran {bt.ran}</span>
          <div className="right">
            <window.Badge tone="live">{bt.status}</window.Badge>
            <button className="btn sm ghost">Clone</button>
            <button className="btn sm accent">Deploy live</button>
          </div>
        </div>

        <div className="kpi-row">
          <window.KPI hero label="Sharpe" value={bt.sharpe.toFixed(2)} delta="vs SPX 0.92" positive />
          <window.KPI label="CAGR" value={bt.cagr.toFixed(1) + '%'} delta="vs SPX 10.4%" positive />
          <window.KPI label="Max Drawdown" value={bt.dd.toFixed(1) + '%'} delta="Recovery 4.2m" positive={false} />
          <window.KPI label="Win rate" value={(bt.winRate * 100).toFixed(1) + '%'} delta={`${bt.trades.toLocaleString()} trades`} positive />
        </div>

        <div className="grid cols-12" style={{ marginTop: 14 }}>
          <window.Tile
            title="Equity vs benchmark"
            className="span-8 hero"
            right={<div className="seg"><div className="opt active">Abs</div><div className="opt">Rel</div></div>}
          >
            {equity ? <window.LineChart series={equity} accent height={280} /> : <div className="skeleton" style={{ height: 280 }} />}
          </window.Tile>

          <window.Tile title="Monthly returns" className="span-4">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 2, fontSize: 9, color: 'var(--ink-3)' }}>
              {['J','F','M','A','M','J','J','A','S','O','N','D'].map(m => <div key={m} style={{ textAlign: 'center' }}>{m}</div>)}
              {Array.from({ length: 11 * 12 }, (_, i) => {
                const r = ((i * 37 + 13) % 100 - 45) / 10;
                const mag = Math.min(1, Math.abs(r) / 8);
                return (
                  <div key={i} style={{
                    aspectRatio: 1,
                    borderRadius: 2,
                    background: r >= 0 ? `rgba(10,135,84,${mag})` : `rgba(208,52,44,${mag})`,
                  }} title={`${r.toFixed(2)}%`} />
                );
              })}
            </div>
            <div style={{ fontSize: 10, color: 'var(--ink-4)', marginTop: 8 }}>2015 → 2025 · 11 years</div>
          </window.Tile>

          <window.Tile title="Drawdown" className="span-8">
            <div className="chart" style={{ height: 140 }}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M 0 5 L 8 5 L 12 40 L 18 25 L 24 45 L 30 20 L 36 60 L 42 35 L 50 10 L 58 80 L 64 55 L 72 30 L 78 70 L 84 40 L 92 15 L 100 8"
                  fill="rgba(208,52,44,0.15)"
                  stroke="var(--neg)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
          </window.Tile>

          <window.Tile title="Statistics" className="span-4">
            {[
              ['Sortino', '2.31'],
              ['Calmar', '1.19'],
              ['Volatility', '12.4%'],
              ['Beta (SPX)', '0.82'],
              ['Alpha (ann.)', '6.4%'],
              ['Avg trade', '+0.48%'],
              ['Avg hold', '31d'],
              ['Turnover', '182%'],
            ].map(([l,v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, padding: '5px 0', borderBottom: '1px solid var(--stroke-3)' }}>
                <span style={{ color: 'var(--ink-3)' }}>{l}</span>
                <span className="mono" style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </window.Tile>
        </div>
      </>
    );
  }

  function History({ backtests, onOpen }) {
    return (
      <window.Tile title="Run history" sub={`${backtests.length} runs`} style={{ marginTop: 14 }}>
        <table className="dtable">
          <thead><tr>
            <th>ID</th><th>Strategy</th><th>Range</th>
            <th className="num">Sharpe</th><th className="num">CAGR</th><th className="num">Max DD</th><th className="num">Win%</th><th className="num">Trades</th>
            <th>Ran</th><th></th>
          </tr></thead>
          <tbody>
            {backtests.map(b => (
              <tr key={b.id} onClick={() => onOpen(b)} style={{ cursor: 'pointer' }}>
                <td className="sym mono">{b.id}</td>
                <td>{b.strategy}</td>
                <td className="muted mono">{b.range}</td>
                <td className="num mono">{b.sharpe.toFixed(2)}</td>
                <td className="num mono" style={{ color: 'var(--pos)' }}>+{b.cagr.toFixed(1)}%</td>
                <td className="num mono" style={{ color: 'var(--neg)' }}>{b.dd.toFixed(1)}%</td>
                <td className="num mono">{(b.winRate * 100).toFixed(1)}%</td>
                <td className="num mono">{b.trades.toLocaleString()}</td>
                <td className="muted">{b.ran}</td>
                <td><button className="btn sm ghost">Open →</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </window.Tile>
    );
  }

  function Compare({ backtests, equity }) {
    const picks = backtests.slice(0, 3);
    return (
      <>
        <window.Tile title="Compare runs" sub={`${picks.length} selected`} className="hero" style={{ marginTop: 14 }}>
          <div className="chart" style={{ height: 280 }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              {['var(--page-accent)','#0A8754','#D97706'].map((c, i) => {
                const offset = i * 6;
                const path = equity ? equity.map((p, idx) => {
                  const x = (idx / (equity.length - 1)) * 100;
                  const y = 100 - ((p.v - 950000 - offset*20000) / 350000) * 80 - 10;
                  return (idx === 0 ? 'M' : 'L') + ' ' + x.toFixed(2) + ' ' + y.toFixed(2);
                }).join(' ') : '';
                return <path key={i} d={path} fill="none" stroke={c} strokeWidth="1.2" vectorEffect="non-scaling-stroke" strokeDasharray={i === 0 ? '' : (i === 1 ? '4 2' : '2 2')} />;
              })}
            </svg>
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: 11.5 }}>
            {picks.map((b, i) => (
              <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 12, height: 2, background: ['var(--page-accent)','#0A8754','#D97706'][i] }} />
                <span style={{ fontWeight: 500 }}>{b.strategy}</span>
                <span className="muted mono">Sharpe {b.sharpe.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </window.Tile>
        <div className="grid cols-3" style={{ marginTop: 14 }}>
          {picks.map(b => (
            <window.Tile key={b.id} title={b.strategy} sub={b.id}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, fontSize: 11.5 }}>
                <div><div style={{ color: 'var(--ink-4)', fontSize: 10 }}>SHARPE</div><div className="mono" style={{ fontWeight: 600 }}>{b.sharpe.toFixed(2)}</div></div>
                <div><div style={{ color: 'var(--ink-4)', fontSize: 10 }}>CAGR</div><div className="mono" style={{ fontWeight: 600, color: 'var(--pos)' }}>+{b.cagr.toFixed(1)}%</div></div>
                <div><div style={{ color: 'var(--ink-4)', fontSize: 10 }}>MAX DD</div><div className="mono" style={{ fontWeight: 600, color: 'var(--neg)' }}>{b.dd.toFixed(1)}%</div></div>
                <div><div style={{ color: 'var(--ink-4)', fontSize: 10 }}>WIN RATE</div><div className="mono" style={{ fontWeight: 600 }}>{(b.winRate * 100).toFixed(1)}%</div></div>
              </div>
            </window.Tile>
          ))}
        </div>
      </>
    );
  }

  Object.assign(window, { BacktestsScreen });
})();
