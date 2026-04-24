/* src/screens/factors.jsx — Factor library / screener / correlation */

(function() {
  const { useState, useMemo } = React;

  function FactorsScreen({ tweaks }) {
    const [deck, setDeck] = useState('Library');
    const { data: factors = [], loading, error } = window.useApi(() => window.api.fetchFactors(), []);

    return (
      <>
        <window.DeckBar tabs={['Library','Screener','Correlation']} active={deck} setActive={setDeck} />

        {loading && <window.Loading label="Loading factor data…" />}
        {error && <window.ErrorState />}
        {!loading && !error && deck === 'Library' && <Library factors={factors} />}
        {!loading && !error && deck === 'Screener' && <Screener factors={factors} />}
        {!loading && !error && deck === 'Correlation' && <Correlation factors={factors} />}
      </>
    );
  }

  function Library({ factors }) {
    const [sort, setSort] = useState('ir');
    const sorted = useMemo(() => [...factors].sort((a, b) => Math.abs(b[sort]) - Math.abs(a[sort])), [factors, sort]);
    return (
      <>
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 14 }}>
          <div className="tile-sub" style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-3)' }}>
            {factors.length} factors · ranked by |{sort.toUpperCase()}|
          </div>
          <div className="seg" style={{ marginLeft: 'auto' }}>
            {['ir','ic','t'].map(k => (
              <div key={k} className={`opt ${sort===k?'active':''}`} onClick={() => setSort(k)}>{k.toUpperCase()}</div>
            ))}
          </div>
        </div>
        <div className="grid cols-3" style={{ marginTop: 14 }}>
          {sorted.map(f => (
            <div className="factorcard" key={f.name}>
              <div className="ftop">
                <h4>{f.name}</h4>
                <span className="fcat">{f.cat}</span>
              </div>
              <div className="frow"><span>IC</span><span className="v" style={{ color: f.ic >= 0 ? 'var(--pos)' : 'var(--neg)' }}>{f.ic.toFixed(3)}</span></div>
              <div className="frow"><span>IR</span><span className="v" style={{ color: f.ir >= 0 ? 'var(--pos)' : 'var(--neg)' }}>{f.ir.toFixed(2)}</span></div>
              <div className="frow"><span>t-stat</span><span className="v">{f.t.toFixed(1)}</span></div>
              <div className="frow"><span>Coverage</span><span className="v">{f.cov.toLocaleString()}</span></div>
              <div className="fnote">{f.note}</div>
            </div>
          ))}
        </div>
      </>
    );
  }

  function Screener({ factors }) {
    return (
      <div className="split narrow-right" style={{ marginTop: 14 }}>
        <window.Tile title="Screener" className="hero" sub="12 rules · 48 hits">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[
              { field:'Market cap', op:'≥', v:'$10B' },
              { field:'Momentum 12-1', op:'top quintile', v:'Q1' },
              { field:'Profitability', op:'≥', v:'0.15' },
              { field:'Earnings revision', op:'>', v:'0' },
              { field:'Liquidity', op:'≥', v:'$50M ADV' },
            ].map((r, i) => (
              <div key={i} style={{
                display: 'grid', gridTemplateColumns: '1fr 120px 140px 24px',
                gap: 8, alignItems: 'center',
                padding: '8px 10px',
                background: 'var(--surface-3)',
                borderRadius: 8,
                fontSize: 12,
              }}>
                <span style={{ fontWeight: 500 }}>{r.field}</span>
                <span className="mono muted">{r.op}</span>
                <span className="mono">{r.v}</span>
                <span style={{ color: 'var(--ink-4)', cursor: 'pointer' }}>×</span>
              </div>
            ))}
            <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }}>＋ Add rule</button>
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--stroke-2)' }}>
            <button className="btn accent">Run screen</button>
            <button className="btn ghost">Save as list</button>
            <div style={{ marginLeft: 'auto', color: 'var(--ink-3)', fontSize: 11.5, alignSelf: 'center' }}>
              Universe: <strong style={{ color: 'var(--ink-2)' }}>Russell 1000</strong>
            </div>
          </div>
        </window.Tile>

        <window.Tile title="Preview · 48 hits" sub="top-ranked by composite">
          <div style={{ fontSize: 11.5, lineHeight: 1.8 }}>
            {[
              ['NVDA','NVIDIA', 0.94],
              ['MSFT','Microsoft', 0.88],
              ['AAPL','Apple', 0.82],
              ['AVGO','Broadcom', 0.79],
              ['LLY','Eli Lilly', 0.76],
              ['COST','Costco', 0.71],
              ['NFLX','Netflix', 0.69],
              ['MA','Mastercard', 0.67],
            ].map(([s,n,sc]) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', padding: '4px 0', borderBottom: '1px solid var(--stroke-3)' }}>
                <span className="sym" style={{ fontWeight: 600, width: 54 }}>{s}</span>
                <span className="muted" style={{ flex: 1 }}>{n}</span>
                <span className="mono">{sc.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </window.Tile>
      </div>
    );
  }

  function Correlation({ factors }) {
    const n = factors.length;
    // Generate pseudo-correlation matrix
    const matrix = useMemo(() => {
      const m = [];
      for (let i = 0; i < n; i++) {
        m[i] = [];
        for (let j = 0; j < n; j++) {
          if (i === j) m[i][j] = 1;
          else {
            const seed = (i * 13 + j * 7 + 3) % 100;
            m[i][j] = ((seed - 50) / 75) * (Math.abs(factors[i].ir - factors[j].ir) < 1 ? 0.6 : 0.3);
          }
        }
      }
      return m;
    }, [factors]);

    const colorFor = v => {
      const mag = Math.abs(v);
      if (v > 0.3) return { bg: `rgba(10,135,84,${mag})`, fg: mag > 0.5 ? '#fff' : 'var(--pos)' };
      if (v < -0.3) return { bg: `rgba(208,52,44,${mag})`, fg: mag > 0.5 ? '#fff' : 'var(--neg)' };
      return { bg: `rgba(71,85,105,${mag * 0.25})`, fg: 'var(--ink-3)' };
    };

    return (
      <window.Tile title="Factor × Factor correlation" className="hero" sub="rolling 252 days" style={{ marginTop: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: `120px repeat(${n}, 1fr)`, gap: 3, marginTop: 8, alignItems: 'center' }}>
          <div />
          {factors.map(f => (
            <div key={f.name} style={{ fontSize: 9.5, color: 'var(--ink-4)', textAlign: 'center', transform: 'rotate(-45deg)', transformOrigin: 'center', height: 24 }}>
              {f.name.slice(0, 8)}
            </div>
          ))}
          {factors.map((fr, i) => (
            <React.Fragment key={fr.name}>
              <div style={{ fontSize: 10.5, color: 'var(--ink-2)', textAlign: 'right', paddingRight: 6 }}>{fr.name}</div>
              {matrix[i].map((v, j) => {
                const c = colorFor(v);
                return (
                  <div key={j} className="hx" style={{ background: c.bg, color: c.fg, fontSize: 9.5 }}>
                    {v.toFixed(2)}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </window.Tile>
    );
  }

  Object.assign(window, { FactorsScreen });
})();
