/* src/screens/settings.jsx — API keys / Notifications / Risk limits / Appearance */

(function() {
  const { useState } = React;

  function SettingsScreen({ tweaks, section }) {
    const deck = section || 'API keys';
    return (
      <>
        {deck === 'API keys' && <APIKeys />}
        {deck === 'Notifications' && <Notifications />}
        {deck === 'Risk limits' && <RiskLimits />}
        {deck === 'Appearance' && <Appearance />}
      </>
    );
  }

  function APIKeys() {
    const brokers = [
      { name:'Interactive Brokers', status:'connected', key:'••••••••••7f3a', account:'U12345678' },
      { name:'Polygon.io',          status:'connected', key:'••••••••••9c11', account:'Market data' },
      { name:'Tradier',             status:'disconnected', key:null },
      { name:'Alpaca',              status:'disconnected', key:null },
    ];
    return (
      <div className="split narrow-right" style={{ marginTop: 14 }}>
        <window.Tile title="Brokers & data" className="hero">
          {brokers.map(b => (
            <div key={b.name} style={{
              display: 'grid',
              gridTemplateColumns: '1fr 180px 100px 80px',
              gap: 10,
              alignItems: 'center',
              padding: '12px 0',
              borderBottom: '1px solid var(--stroke-3)',
            }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{b.name}</div>
                <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>{b.account || 'Not configured'}</div>
              </div>
              <div className="mono" style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>{b.key || '—'}</div>
              <window.Badge tone={b.status === 'connected' ? 'live' : ''}>{b.status}</window.Badge>
              <button className="btn sm ghost">{b.status === 'connected' ? 'Manage' : 'Connect'}</button>
            </div>
          ))}
        </window.Tile>
        <window.Tile title="Add provider">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {['Schwab','TD Ameritrade','FINRA TRF','FRED','Bloomberg Terminal'].map(p => (
              <button key={p} className="btn ghost" style={{ justifyContent: 'flex-start' }}>＋ {p}</button>
            ))}
          </div>
        </window.Tile>
      </div>
    );
  }

  function Notifications() {
    return (
      <div className="split" style={{ marginTop: 14 }}>
        <window.Tile title="Channels" className="hero">
          {[
            ['Email', 'eric@gmail.com', true],
            ['SMS', '+1 415 ••• ••12', true],
            ['Slack', '#eliosquant-alerts', true],
            ['Desktop push', 'eric-mbp', true],
            ['Phone call', '—', false],
          ].map(([c, v, on]) => (
            <div key={c} style={{ display: 'flex', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--stroke-3)' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, fontSize: 13 }}>{c}</div>
                <div className="muted" style={{ fontSize: 11 }}>{v}</div>
              </div>
              <Switch on={on} />
            </div>
          ))}
        </window.Tile>
        <window.Tile title="Alert rules">
          {[
            ['Position P&L', 'when > ±5% in a day', 'Email, SMS'],
            ['Strategy drawdown', 'when > 8%', 'Email, Slack'],
            ['Risk limit', 'any breach', 'Email, SMS, Push'],
            ['Backtest complete', 'always', 'Slack'],
            ['Market close recap', 'daily 16:15 ET', 'Email'],
          ].map(([r, cond, ch]) => (
            <div key={r} style={{ padding: '10px 0', borderBottom: '1px solid var(--stroke-3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 500 }}>
                <span>{r}</span>
                <span className="muted" style={{ fontWeight: 400, fontSize: 11 }}>{ch}</span>
              </div>
              <div className="muted" style={{ fontSize: 11 }}>{cond}</div>
            </div>
          ))}
          <button className="btn sm ghost" style={{ marginTop: 10 }}>＋ New rule</button>
        </window.Tile>
      </div>
    );
  }

  function RiskLimits() {
    return (
      <window.Tile title="Risk limits" className="hero" sub="hard stops applied at the broker" style={{ marginTop: 14 }}>
        <div className="grid cols-2">
          <div className="field"><label>Max single position</label><div className="input mono">10.0%</div></div>
          <div className="field"><label>Max sector exposure</label><div className="input mono">40.0%</div></div>
          <div className="field"><label>Gross exposure cap</label><div className="input mono">2.00×</div></div>
          <div className="field"><label>Net exposure cap</label><div className="input mono">±1.50×</div></div>
          <div className="field"><label>VaR 95% (1d) cap</label><div className="input mono">$50,000</div></div>
          <div className="field"><label>Daily loss limit</label><div className="input mono">-$25,000</div></div>
          <div className="field"><label>Drawdown kill switch</label><div className="input mono">-15.0%</div></div>
          <div className="field"><label>Position count cap</label><div className="input mono">50</div></div>
        </div>
        <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--stroke-2)', display: 'flex', gap: 6 }}>
          <button className="btn accent">Save</button>
          <button className="btn ghost">Reset to defaults</button>
          <div style={{ marginLeft: 'auto', fontSize: 11.5, color: 'var(--ink-3)', alignSelf: 'center' }}>
            Last changed: <strong style={{ color: 'var(--ink-2)' }}>Apr 18, 2026</strong>
          </div>
        </div>
      </window.Tile>
    );
  }

  function Appearance() {
    return (
      <div className="split" style={{ marginTop: 14 }}>
        <window.Tile title="Theme" className="hero">
          <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
            {[
              ['Light', true, ['#F5F5F7','#FFFFFF','#1D1D1F']],
              ['Dark', false, ['#1C1C1E','#2C2C2E','#FAFAFA']],
              ['Auto', false, ['#F5F5F7','#2C2C2E','#1D1D1F']],
            ].map(([name, active, cols]) => (
              <div key={name} style={{
                flex: 1,
                padding: 12,
                borderRadius: 10,
                border: `1px solid ${active ? 'var(--page-accent)' : 'var(--stroke-2)'}`,
                background: active ? 'var(--page-accent-soft)' : 'var(--surface)',
                cursor: 'pointer',
              }}>
                <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                  {cols.map((c, i) => <div key={i} style={{ flex: 1, height: 32, borderRadius: 4, background: c, border: '1px solid var(--stroke-2)' }} />)}
                </div>
                <div style={{ fontSize: 12, fontWeight: 500 }}>{name}</div>
              </div>
            ))}
          </div>
        </window.Tile>
        <window.Tile title="Typography & density">
          <div className="field"><label>Density</label>
            <div className="seg" style={{ marginTop: 4 }}>
              <div className="opt">Compact</div>
              <div className="opt active">Default</div>
              <div className="opt">Cozy</div>
            </div>
          </div>
          <div className="field"><label>Font</label>
            <div className="seg" style={{ marginTop: 4 }}>
              <div className="opt active">System</div>
              <div className="opt">Inter</div>
              <div className="opt">SF Pro</div>
            </div>
          </div>
          <div className="field"><label>Number format</label>
            <div className="seg" style={{ marginTop: 4 }}>
              <div className="opt active">Tabular</div>
              <div className="opt">Proportional</div>
            </div>
          </div>
          <div className="field"><label>Accent (per page)</label>
            <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
              {['#4F46E5','#0D9488','#D97706','#7C3AED','#0284C7','#059669','#E11D48','#475569'].map(c => (
                <div key={c} style={{ width: 22, height: 22, borderRadius: 6, background: c, cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }} />
              ))}
            </div>
          </div>
        </window.Tile>
      </div>
    );
  }

  function Switch({ on }) {
    const [v, setV] = useState(on);
    return (
      <div
        onClick={() => setV(!v)}
        style={{
          width: 34, height: 20,
          borderRadius: 999,
          background: v ? 'var(--page-accent)' : 'var(--stroke)',
          padding: 2,
          cursor: 'pointer',
          transition: 'background 140ms ease',
          flexShrink: 0,
        }}
      >
        <div style={{
          width: 16, height: 16,
          borderRadius: 50,
          background: '#fff',
          transform: v ? 'translateX(14px)' : 'translateX(0)',
          transition: 'transform 160ms ease',
          boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
        }} />
      </div>
    );
  }

  Object.assign(window, { SettingsScreen });
})();
