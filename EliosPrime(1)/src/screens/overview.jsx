/* src/screens/overview.jsx — Command Center Heads-up */

(function() {
  const { useState } = React;

  function OverviewScreen({ tweaks }) {
    const { data, loading, error } = window.useApi(() => window.api.fetchOverview(), []);

    if (loading) return <window.Loading label="Loading command center…" />;
    if (error) return <window.ErrorState sub="Could not fetch overview data." />;
    if (!data) return <window.Empty title="No overview data" />;

    const { kpis, equityCurve, topMovers, activeStrategies, alerts, aiBrief } = data;
    const showAI = tweaks?.showAI !== false;

    return (
      <>
        {/* KPI row */}
        <div className="kpi-row">
          <window.KPI
            hero
            label="Portfolio Value"
            value={window.fmt.usd(kpis.portfolioValue)}
            delta={`+${window.fmt.usd(kpis.dailyPnl)}`}
            deltaPct={`+${kpis.dailyPnlPct.toFixed(2)}%`}
            positive
            spark={<window.Spark values={equityCurve.slice(-30).map(p => p.v)} positive height={28} />}
          />
          <window.KPI
            label="Daily P&L"
            value={window.fmt.usd(kpis.dailyPnl)}
            delta={`${kpis.dailyPnlPct > 0 ? '+' : ''}${kpis.dailyPnlPct.toFixed(2)}%`}
            positive={kpis.dailyPnl > 0}
            spark={<window.Spark values={equityCurve.slice(-20).map((p,i,a) => a[Math.max(0,i-1)] ? p.v - a[Math.max(0,i-1)].v : 0)} positive={kpis.dailyPnl > 0} />}
          />
          <window.KPI
            label="Open Positions"
            value={kpis.openPositions}
            delta={`${kpis.cashPct.toFixed(1)}% cash`}
            positive
          />
          <window.KPI
            label="Sharpe (90d)"
            value={kpis.sharpe.toFixed(2)}
            delta={`Gross ${kpis.grossExposure.toFixed(2)}× · Net ${kpis.netExposure.toFixed(2)}×`}
            positive
          />
        </div>

        {/* Main bento */}
        <div className="grid cols-12" style={{ marginTop: 14 }}>
          {/* Hero equity chart — spans 8 */}
          <window.Tile
            title="Equity Curve"
            sub="90 days"
            className="span-8 hero"
            right={
              <div className="seg">
                <div className="opt">1D</div>
                <div className="opt">1W</div>
                <div className="opt">1M</div>
                <div className="opt active">3M</div>
                <div className="opt">1Y</div>
                <div className="opt">All</div>
              </div>
            }
          >
            <window.LineChart series={equityCurve} accent height={280} />
          </window.Tile>

          {/* AI brief — spans 4 */}
          <div className="span-4" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {showAI && (
              <div className="ai-brief">
                <div className="ai-brief-head">
                  <span className="dot" />
                  Market AI · 09:42 ET
                </div>
                <div>{aiBrief}</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                  <button className="btn sm soft">Ask a follow-up</button>
                  <button className="btn sm ghost">View sources</button>
                </div>
              </div>
            )}

            <window.Tile title="Alerts" sub={`${alerts.length} today`}>
              {alerts.map((a, i) => (
                <div className="alert-row" key={i}>
                  <div className="alert-time">{a.when}</div>
                  <div className={`alert-dot ${a.level}`} />
                  <div className="alert-text">{a.text}</div>
                </div>
              ))}
            </window.Tile>
          </div>

          {/* Top movers */}
          <window.Tile
            title="Top Movers"
            sub="your book"
            className="span-4"
            right={<button className="btn sm ghost">View all</button>}
          >
            {topMovers.map(m => {
              const pos = m.chg >= 0;
              const magnitude = Math.min(100, Math.abs(m.chg) * 25);
              return (
                <div className="mover-row" key={m.sym}>
                  <div className="mover-sym">{m.sym}</div>
                  <div className="mover-name">{m.name}</div>
                  <div className="mover-px">${m.px.toFixed(2)}</div>
                  <div className="mover-bar">
                    <i className={pos ? 'pos' : 'neg'} style={{ width: magnitude + '%' }} />
                  </div>
                  <div className={`mover-chg ${pos ? 'pos' : 'neg'}`}>
                    {pos ? '+' : ''}{m.chg.toFixed(2)}%
                  </div>
                </div>
              );
            })}
          </window.Tile>

          {/* Active strategies */}
          <window.Tile
            title="Active Strategies"
            className="span-4"
            right={<button className="btn sm ghost">Manage</button>}
          >
            {activeStrategies.map(s => {
              const tone =
                s.status === 'live' ? 'live' :
                s.status === 'paused' ? 'warn' :
                s.status === 'backtest' ? 'accent' :
                '';
              const posPnl = s.pnl >= 0;
              return (
                <div className="strat-row" key={s.name}>
                  <div className="strat-name">
                    {s.name}
                    <window.Badge tone={tone}>{s.status}</window.Badge>
                  </div>
                  <div className={`strat-pnl ${posPnl ? 'pos' : 'neg'}`}>
                    {posPnl ? '+' : ''}${Math.abs(s.pnl).toLocaleString()}
                  </div>
                  <div className="strat-sharpe">{s.sharpe.toFixed(2)}</div>
                  <div className="strat-sharpe" style={{ color: 'var(--neg)' }}>{s.dd.toFixed(1)}%</div>
                </div>
              );
            })}
          </window.Tile>

          {/* Exposure breakdown */}
          <window.Tile title="Exposure" className="span-4">
            <div style={{ fontSize: 12, color: 'var(--ink-3)', marginBottom: 10 }}>By sector · current</div>
            {[
              { sec: 'Technology',     w: 0.34, chg:  1.84 },
              { sec: 'Consumer Disc.', w: 0.16, chg: -0.42 },
              { sec: 'Financials',     w: 0.14, chg:  0.31 },
              { sec: 'Health Care',    w: 0.11, chg:  0.62 },
              { sec: 'Industrials',    w: 0.09, chg:  0.18 },
              { sec: 'Other',          w: 0.16, chg:  0.24 },
            ].map(row => (
              <div key={row.sec} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                  <span style={{ color: 'var(--ink-2)' }}>{row.sec}</span>
                  <span className="mono" style={{ color: 'var(--ink-3)' }}>
                    {(row.w * 100).toFixed(1)}%
                    <span style={{ marginLeft: 8, color: row.chg >= 0 ? 'var(--pos)' : 'var(--neg)' }}>
                      {row.chg >= 0 ? '+' : ''}{row.chg.toFixed(2)}%
                    </span>
                  </span>
                </div>
                <div style={{ height: 6, background: 'var(--surface-3)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{
                    width: (row.w / 0.34 * 100) + '%',
                    height: '100%',
                    background: 'var(--page-accent)',
                    opacity: 0.55,
                    borderRadius: 3,
                  }} />
                </div>
              </div>
            ))}
          </window.Tile>
        </div>
      </>
    );
  }

  Object.assign(window, { OverviewScreen });
})();
