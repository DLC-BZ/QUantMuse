/* src/screens/strategies.jsx — Library / Detail / Editor */

(function() {
  const { useState } = React;

  function StrategiesScreen({ tweaks }) {
    const [deck, setDeck] = useState('Library');
    const [selected, setSelected] = useState(null);
    const { data: strategies = [], loading, error } = window.useApi(() => window.api.fetchStrategies(), []);

    return (
      <>
        <window.DeckBar tabs={['Library','Detail','Editor']} active={deck} setActive={setDeck} />
        {loading && <window.Loading label="Loading strategies…" />}
        {error && <window.ErrorState />}
        {!loading && !error && deck === 'Library' && <Library strategies={strategies} onSelect={s => { setSelected(s); setDeck('Detail'); }} />}
        {!loading && !error && deck === 'Detail' && <Detail strategy={selected || strategies[0]} />}
        {!loading && !error && deck === 'Editor' && <Editor />}
      </>
    );
  }

  function Library({ strategies, onSelect }) {
    return (
      <>
        <div style={{ display: 'flex', gap: 8, marginTop: 14, alignItems: 'center' }}>
          <div className="seg">
            <div className="opt active">All</div>
            <div className="opt">Live</div>
            <div className="opt">Paused</div>
            <div className="opt">Backtest</div>
            <div className="opt">Drafts</div>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <button className="btn accent">＋ New strategy</button>
          </div>
        </div>
        <div className="grid cols-3" style={{ marginTop: 14 }}>
          {strategies.map(s => {
            const tone = s.status === 'live' ? 'live' :
                         s.status === 'paused' ? 'warn' :
                         s.status === 'backtest' ? 'accent' : '';
            return (
              <div key={s.name} className="factorcard" onClick={() => onSelect(s)} style={{ cursor: 'pointer' }}>
                <div className="ftop">
                  <h4>{s.name}</h4>
                  <window.Badge tone={tone}>{s.status}</window.Badge>
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>{s.tag} · {s.universe}</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--stroke-3)' }}>
                  <div>
                    <div style={{ fontSize: 10, color: 'var(--ink-4)' }}>SHARPE</div>
                    <div className="mono" style={{ fontWeight: 600 }}>{s.sharpe.toFixed(2)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: 'var(--ink-4)' }}>CAGR</div>
                    <div className="mono" style={{ fontWeight: 600, color: 'var(--pos)' }}>{s.cagr.toFixed(1)}%</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: 'var(--ink-4)' }}>MAX DD</div>
                    <div className="mono" style={{ fontWeight: 600, color: 'var(--neg)' }}>{s.dd.toFixed(1)}%</div>
                  </div>
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--ink-4)', marginTop: 4 }}>Rebalance: {s.rebalance}</div>
              </div>
            );
          })}
        </div>
      </>
    );
  }

  function Detail({ strategy }) {
    if (!strategy) return <window.Empty title="No strategy selected" sub="Pick one from the Library." />;
    const { data, loading } = window.useApi(() => window.api.fetchOverview(), []);
    return (
      <div className="split narrow-right" style={{ marginTop: 14 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <window.Tile className="hero" title={strategy.name} right={<window.Badge tone={strategy.status === 'live' ? 'live' : ''}>{strategy.status}</window.Badge>}>
            <div style={{ fontSize: 12, color: 'var(--ink-3)', marginBottom: 12 }}>
              {strategy.tag} · {strategy.universe} · Rebalance: {strategy.rebalance}
            </div>
            {loading ? <div className="skeleton" style={{ height: 260 }} /> : <window.LineChart series={data.equityCurve} accent height={260} />}
          </window.Tile>

          <div className="grid cols-4">
            {[
              ['Sharpe', strategy.sharpe.toFixed(2)],
              ['CAGR', strategy.cagr.toFixed(1) + '%'],
              ['Max DD', strategy.dd.toFixed(1) + '%'],
              ['Win rate', '58.4%'],
            ].map(([l, v]) => (
              <div className="kpi-card" key={l}>
                <div className="kpi-label">{l}</div>
                <div className="kpi-value" style={{ fontSize: 20 }}>{v}</div>
              </div>
            ))}
          </div>

          <window.Tile title="Current holdings">
            <table className="dtable">
              <thead><tr><th>Symbol</th><th>Name</th><th className="num">Weight</th><th className="num">P&L</th><th className="num">Held</th></tr></thead>
              <tbody>
                {['NVDA','MSFT','AAPL','GOOGL','AVGO','LLY','COST','NFLX'].map((s,i) => (
                  <tr key={s}>
                    <td className="sym">{s}</td>
                    <td className="muted">{ {NVDA:'NVIDIA',MSFT:'Microsoft',AAPL:'Apple',GOOGL:'Alphabet',AVGO:'Broadcom',LLY:'Eli Lilly',COST:'Costco',NFLX:'Netflix'}[s] }</td>
                    <td className="num mono">{(8.2 - i*0.6).toFixed(2)}%</td>
                    <td className="num mono" style={{ color: i < 5 ? 'var(--pos)' : 'var(--neg)' }}>{i < 5 ? '+' : '-'}${(1200 - i*80).toLocaleString()}</td>
                    <td className="num muted">{3 + i}d</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </window.Tile>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <window.Tile title="Parameters">
            {[
              ['Lookback', '252d'],
              ['Rebalance', strategy.rebalance],
              ['Universe', strategy.universe],
              ['Position count', '20'],
              ['Max weight', '8%'],
              ['Min liquidity', '$50M ADV'],
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 12, borderBottom: '1px solid var(--stroke-3)' }}>
                <span style={{ color: 'var(--ink-3)' }}>{l}</span>
                <span className="mono" style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </window.Tile>
          <window.Tile title="Actions">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <button className="btn accent">Run backtest</button>
              <button className="btn ghost">Edit parameters</button>
              <button className="btn ghost">{strategy.status === 'live' ? 'Pause' : 'Deploy live'}</button>
              <button className="btn ghost">Clone</button>
            </div>
          </window.Tile>
        </div>
      </div>
    );
  }

  function Editor() {
    return (
      <div className="split" style={{ marginTop: 14 }}>
        <window.Tile title="Strategy logic" sub="Python / DSL" className="hero" style={{ minHeight: 440 }}>
          <pre style={{
            margin: 0,
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            lineHeight: 1.6,
            color: 'var(--ink-2)',
            background: 'var(--surface-3)',
            padding: 14,
            borderRadius: 8,
            border: '1px solid var(--stroke-2)',
            overflow: 'auto',
          }}>
{`from eliosquant import Strategy, factors, universe

class Momentum12_1(Strategy):
    universe = universe.SP500
    rebalance = 'monthly'

    def signal(self, date, data):
        # 12-month return excluding most recent month
        mom = data.returns(lookback=252, skip=21)
        return mom.rank(pct=True)

    def positions(self, signal, date):
        top = signal.top(n=20)
        return top.equal_weight()

    def risk(self):
        return {
            'max_weight': 0.08,
            'min_adv': 50_000_000,
            'gross_target': 1.0,
        }`}
          </pre>
        </window.Tile>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <window.Tile title="Build & validate">
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn accent">▶ Run backtest</button>
              <button className="btn ghost">Validate</button>
            </div>
            <div style={{ marginTop: 10, fontSize: 11.5, color: 'var(--ink-3)' }}>
              ✓ Syntax check<br/>
              ✓ Universe resolves (502 symbols)<br/>
              ✓ Risk limits valid<br/>
              <span style={{ color: 'var(--warn)' }}>⚠ Lookback requires ≥ 252d of data</span>
            </div>
          </window.Tile>
          <window.Tile title="Schedule">
            <div className="field"><label>Cadence</label><div className="input">Monthly · last trading day</div></div>
            <div className="field"><label>Cutoff</label><div className="input">15:55 ET</div></div>
            <div className="field"><label>Broker</label><div className="input">Interactive Brokers</div></div>
          </window.Tile>
        </div>
      </div>
    );
  }

  Object.assign(window, { StrategiesScreen });
})();
