/* src/screens/market.jsx — Symbol Explorer */

(function() {
  const { useState } = React;

  function MarketScreen({ tweaks }) {
    const [sym, setSym] = useState('AAPL');
    const { data, loading, error } = window.useApi(() => window.api.fetchSymbol(sym), [sym]);

    return (
      <>
        <div className="split wide-right" style={{ marginTop: 14 }}>
          <window.Tile className="hero" title={null}>
            {loading ? <window.Loading label={`Loading ${sym}…`} /> :
             error ? <window.ErrorState /> :
             !data ? <window.Empty /> : (
              <>
                <div className="sym-hero">
                  <div>
                    <div className="sym-mark">{data.sym}</div>
                    <div className="sym-name">{data.name} · {data.sector} / {data.industry}</div>
                  </div>
                  <div style={{ flex: 1 }} />
                  <div style={{ textAlign: 'right' }}>
                    <div className="px">${data.px.toFixed(2)}</div>
                    <div className={`chg ${data.chg >= 0 ? '' : ''}`} style={{ color: data.chg >= 0 ? 'var(--pos)' : 'var(--neg)' }}>
                      {data.chg >= 0 ? '▲' : '▼'} {data.chg.toFixed(2)} ({data.chgPct.toFixed(2)}%)
                    </div>
                  </div>
                </div>
                <div className="sym-meta">
                  {[
                    ['Day Range',  `${data.dayLow.toFixed(2)} – ${data.dayHigh.toFixed(2)}`],
                    ['52w Range',  `${data.y52Low.toFixed(2)} – ${data.y52High.toFixed(2)}`],
                    ['Mkt Cap',    window.fmt.big(data.mcap)],
                    ['P/E',        data.pe.toFixed(1)],
                    ['P/B',        data.pb.toFixed(1)],
                    ['P/S',        data.ps.toFixed(1)],
                    ['Div Yld',    data.divYield.toFixed(2) + '%'],
                    ['EPS',        data.eps.toFixed(2)],
                  ].map(([l, v]) => (
                    <div className="cell" key={l}>
                      <label>{l}</label>
                      <div className="v">{v}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '14px 0 8px' }}>
                  <div className="seg">
                    <div className="opt">1D</div>
                    <div className="opt">1W</div>
                    <div className="opt">1M</div>
                    <div className="opt active">3M</div>
                    <div className="opt">1Y</div>
                    <div className="opt">All</div>
                  </div>
                  <div className="seg" style={{ marginLeft: 'auto' }}>
                    <div className="opt active">Candles</div>
                    <div className="opt">Line</div>
                    <div className="opt">Area</div>
                  </div>
                </div>
                <window.Candles data={data.candles.slice(-60)} height={300} />
              </>
            )}
          </window.Tile>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <window.Tile title="Watchlist" right={<button className="btn sm ghost">＋</button>}>
              {['AAPL','NVDA','MSFT','GOOGL','META','TSLA','AMD'].map(s => (
                <div key={s}
                  onClick={() => setSym(s)}
                  className="mover-row"
                  style={{ cursor: 'pointer', background: s === sym ? 'var(--page-accent-soft)' : undefined, borderRadius: 6, padding: '6px 8px', margin: '0 -8px', borderBottom: 'none' }}
                >
                  <div className="mover-sym" style={{ color: s === sym ? 'var(--page-accent-ink)' : undefined }}>{s}</div>
                  <div className="mover-name">{ {AAPL:'Apple',NVDA:'NVIDIA',MSFT:'Microsoft',GOOGL:'Alphabet',META:'Meta',TSLA:'Tesla',AMD:'AMD'}[s] }</div>
                  <div className="mover-px">—</div>
                </div>
              ))}
            </window.Tile>

            <window.Tile title={`News · ${sym}`}>
              {data?.news?.map((n, i) => (
                <div className="news-row" key={i}>
                  <div className="news-time">{n.t}</div>
                  <div className="news-sent neu" />
                  <div className="news-body">
                    <div className="news-head">{n.head}</div>
                    <div className="news-src"><span className="sym">{data.sym}</span> · {n.src}</div>
                  </div>
                </div>
              ))}
            </window.Tile>

            <window.Tile title="Quick Actions">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <button className="btn accent">Add to Strategy…</button>
                <button className="btn ghost">Run Backtest on {sym}</button>
                <button className="btn ghost">Open in Research</button>
              </div>
            </window.Tile>
          </div>
        </div>
      </>
    );
  }

  Object.assign(window, { MarketScreen });
})();
