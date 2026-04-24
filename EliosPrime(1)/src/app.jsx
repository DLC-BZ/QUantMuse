/* src/app.jsx — top-level App: routing, sub-nav, accent system */

const { useState, useEffect } = React;

/* ── Sub-tabs per top-level section ─────────────────────────────────────── */
const SUBTABS = {
  Overview:  null, // locked to Heads-up
  Research:  ['Market','Factors','Strategies'],
  Execution: ['Backtests','Portfolio','AI / Intel'],
  Settings:  ['API keys','Notifications','Risk limits','Appearance'],
};

/* ── Accent map (per leaf screen) ───────────────────────────────────────── */
const ACCENTS = {
  'Overview':        'indigo',
  'Market':          'teal',
  'Factors':         'amber',
  'Strategies':      'violet',
  'Backtests':       'sky',
  'Portfolio':       'emerald',
  'AI / Intel':      'rose',
  'API keys':        'slate',
  'Notifications':   'slate',
  'Risk limits':     'slate',
  'Appearance':      'slate',
};

/* ── Screen registry ────────────────────────────────────────────────────── */
const SCREENS = {
  'Overview':      () => <window.OverviewScreen   tweaks={window.__tweaks} />,
  'Market':        () => <window.MarketScreen     tweaks={window.__tweaks} />,
  'Factors':       () => <window.FactorsScreen    tweaks={window.__tweaks} />,
  'Strategies':    () => <window.StrategiesScreen tweaks={window.__tweaks} />,
  'Backtests':     () => <window.BacktestsScreen  tweaks={window.__tweaks} />,
  'Portfolio':     () => <window.PortfolioScreen  tweaks={window.__tweaks} />,
  'AI / Intel':    () => <window.AiScreen         tweaks={window.__tweaks} />,
  'API keys':      () => <window.SettingsScreen   tweaks={window.__tweaks} section="API keys" />,
  'Notifications': () => <window.SettingsScreen   tweaks={window.__tweaks} section="Notifications" />,
  'Risk limits':   () => <window.SettingsScreen   tweaks={window.__tweaks} section="Risk limits" />,
  'Appearance':    () => <window.SettingsScreen   tweaks={window.__tweaks} section="Appearance" />,
};

/* ── Page-head titles ───────────────────────────────────────────────────── */
const TITLES = {
  'Overview':      { t: 'Command Center', s: 'Heads-up on your book, strategies, and market at a glance' },
  'Market':        { t: 'Market',         s: 'Symbol explorer · price, fundamentals, news' },
  'Factors':       { t: 'Factors',        s: 'Library, screener, and correlation' },
  'Strategies':    { t: 'Strategies',     s: 'Library, detail, and editor' },
  'Backtests':     { t: 'Backtests',      s: 'Configure, run, and compare historical tests' },
  'Portfolio':     { t: 'Portfolio',      s: 'Positions, allocation, risk, and attribution' },
  'AI / Intel':    { t: 'AI · Intel',     s: 'Live commentary, news, sentiment' },
  'API keys':      { t: 'Settings',       s: 'Brokers and market-data connections' },
  'Notifications': { t: 'Settings',       s: 'Channels and alert rules' },
  'Risk limits':   { t: 'Settings',       s: 'Hard stops applied at the broker' },
  'Appearance':    { t: 'Settings',       s: 'Theme, typography, density, accents' },
};

/* ── Root ───────────────────────────────────────────────────────────────── */
function App() {
  // Top-level route
  const [nav, setNav] = useState('Overview');

  // Sub-route (per top-level)
  const [subtab, setSubtab] = useState({
    Research: 'Market',
    Execution: 'Backtests',
    Settings: 'API keys',
  });

  // Compute leaf screen name
  const subtabs = SUBTABS[nav];
  const leaf = subtabs ? subtab[nav] || subtabs[0] : nav;

  // Apply accent to #root via data attribute
  useEffect(() => {
    const root = document.getElementById('root');
    root.setAttribute('data-accent', ACCENTS[leaf] || 'slate');
    root.setAttribute('data-density', (window.__tweaks?.density) || 'default');
  }, [leaf]);

  // Measure the active top-nav pill so the sub-nav dropdown centers under it
  const [pillCenter, setPillCenter] = React.useState(null);
  React.useLayoutEffect(() => {
    function measure() {
      const pill = document.querySelector('.pillnav .pill.active');
      const wrap = document.querySelector('.subnav-wrap');
      if (!pill || !wrap) { setPillCenter(null); return; }
      const pr = pill.getBoundingClientRect();
      const wr = wrap.getBoundingClientRect();
      setPillCenter(pr.left + pr.width / 2 - wr.left);
    }
    measure();
    window.addEventListener('resize', measure);
    // Pill animation settles ~240ms; re-measure after that
    const t = setTimeout(measure, 260);
    return () => { window.removeEventListener('resize', measure); clearTimeout(t); };
  }, [nav, leaf]);

  const Screen = SCREENS[leaf] || (() => <window.Empty title="Coming soon" />);
  const title = TITLES[leaf];

  return (
    <div className="app">
      <window.Topbar active={nav} setActive={setNav} />

      {/* Sub-tabs — centered under the active top-nav pill */}
      {subtabs && (
        <div className="subnav-wrap">
          <div
            className="subnav"
            style={pillCenter != null ? {
              position: 'absolute',
              left: pillCenter,
              transform: 'translateX(-50%)',
              top: 0,
            } : undefined}
          >
            {subtabs.map(t => (
              <div
                key={t}
                className={`subtab ${leaf === t ? 'active' : ''}`}
                onClick={() => setSubtab(s => ({ ...s, [nav]: t }))}
              >
                <span className="glyph">{t[0]}</span>
                {t}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Page head */}
      <div className="pagehead">
        <h1>{title?.t}</h1>
        <span className="sub">{title?.s}</span>
        <div className="right">
          <button className="btn sm ghost">Export</button>
          <button className="btn sm ghost">Share</button>
        </div>
      </div>

      {/* Leaf screen */}
      <Screen />
    </div>
  );
}

Object.assign(window, { App, SUBTABS, ACCENTS, SCREENS });
