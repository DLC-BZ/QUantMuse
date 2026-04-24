/* src/screens/ai.jsx — Sentiment / Commentary / News */

(function() {
  const { useState } = React;

  function AiScreen({ tweaks }) {
    const [deck, setDeck] = useState('Commentary');
    return (
      <>
        <window.DeckBar tabs={['Commentary','News','Sentiment']} active={deck} setActive={setDeck} />
        {deck === 'Commentary' && <Commentary />}
        {deck === 'News' && <NewsFeed />}
        {deck === 'Sentiment' && <Sentiment />}
      </>
    );
  }

  function Commentary() {
    const [prompt, setPrompt] = useState('');
    const [messages, setMessages] = useState([
      { role:'ai', t:'09:42', text:'Risk on. Semis leading (NVDA +3.2%, SMH +1.8%) on capex beat from hyperscalers. Breadth improving — 62% of S&P up. Your book is +1.45% vs SPX +0.9%; alpha from semis overweight.' },
      { role:'user', t:'09:44', text:'What explains the 58 bps of alpha vs benchmark today?' },
      { role:'ai', t:'09:44', text:'Decomposition — Sector: +42 bps (Tech overweight 6pp vs SPX). Stock selection: +19 bps (NVDA +320 bps vs +150 benchmark weight contrib). Factor: +8 bps (Momentum +5, Quality +3). Costs: -11 bps.' },
    ]);

    function send() {
      if (!prompt.trim()) return;
      const t = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
      setMessages(m => [...m, { role:'user', t, text: prompt }]);
      const q = prompt; setPrompt('');
      window.api.askMarket(q).then(r => {
        setMessages(m => [...m, { role:'ai', t, text: r.answer }]);
      });
    }

    return (
      <div className="split narrow-right" style={{ marginTop: 14 }}>
        <window.Tile className="hero" title="Market AI" sub="Haiku 4.5" right={<window.Badge tone="accent">live</window.Badge>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 380, maxHeight: 520, overflowY: 'auto', paddingRight: 6 }}>
            {messages.map((m, i) => (
              <div key={i} style={{
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '78%',
                padding: '8px 12px',
                borderRadius: 12,
                fontSize: 12.5,
                lineHeight: 1.55,
                background: m.role === 'user' ? 'var(--page-accent)' : 'var(--surface)',
                color: m.role === 'user' ? '#fff' : 'var(--ink)',
                border: m.role === 'user' ? 'none' : '1px solid var(--stroke-2)',
                boxShadow: m.role === 'user' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
              }}>
                <div style={{ fontSize: 10, opacity: 0.6, marginBottom: 3 }}>{m.role === 'ai' ? 'Market AI' : 'You'} · {m.t}</div>
                {m.text}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--stroke-2)' }}>
            <input
              className="input"
              style={{ flex: 1 }}
              placeholder="Ask about markets, your book, or a symbol…"
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
            />
            <button className="btn accent" onClick={send}>Send</button>
          </div>
        </window.Tile>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <window.Tile title="Suggested">
            {[
              'Why is NVDA outperforming today?',
              'Show me my worst positions this week',
              'What\'s Momentum 12-1 holding right now?',
              'Stress test my book on a 20% SPX drawdown',
              'Summarize earnings this week',
            ].map(s => (
              <div key={s} onClick={() => setPrompt(s)} style={{ padding: '7px 10px', margin: '0 -10px', fontSize: 12, color: 'var(--ink-2)', cursor: 'pointer', borderRadius: 6, transition: 'background 120ms' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >{s}</div>
            ))}
          </window.Tile>
          <window.Tile title="Context">
            <div style={{ fontSize: 11.5, color: 'var(--ink-3)', lineHeight: 1.7 }}>
              AI has access to your portfolio, open strategies, live prices, and the last 90 days of news. It cannot trade or change risk limits.
            </div>
            <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {['Positions','Strategies','Factors','Backtests','News'].map(c => (
                <span key={c} className="chip" style={{ fontSize: 10.5 }}>{c}</span>
              ))}
            </div>
          </window.Tile>
        </div>
      </div>
    );
  }

  function NewsFeed() {
    const { data: news = [], loading, error } = window.useApi(() => window.api.fetchNews(), []);
    if (loading) return <window.Loading label="Loading news feed…" />;
    if (error) return <window.ErrorState />;
    if (!news.length) return <window.Empty title="No news" sub="Check back after market open." />;
    return (
      <div className="split" style={{ marginTop: 14 }}>
        <window.Tile title="Live news" sub="curated for your book" className="hero">
          {news.map((n, i) => (
            <div className="news-row" key={i}>
              <div className="news-time">{n.t}</div>
              <div className={`news-sent ${n.sent}`} />
              <div className="news-body">
                <div className="news-head">{n.head}</div>
                <div className="news-src">
                  <span className="sym">{n.sym}</span> · {n.src}
                  <span className={`badge ${n.sent === 'pos' ? 'pos' : n.sent === 'neg' ? 'neg' : ''}`} style={{ marginLeft: 'auto' }}>
                    {n.sent === 'pos' ? 'Positive' : n.sent === 'neg' ? 'Negative' : 'Neutral'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </window.Tile>
        <window.Tile title="Filters">
          <div className="field"><label>Symbols</label><div className="input">NVDA, AAPL, MSFT…</div></div>
          <div className="field"><label>Sentiment</label>
            <div className="seg" style={{ marginTop: 4 }}>
              <div className="opt active">All</div>
              <div className="opt">Positive</div>
              <div className="opt">Negative</div>
            </div>
          </div>
          <div className="field"><label>Sources</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
              {['Bloomberg','Reuters','WSJ','FT','CNBC','The Verge'].map(s => <span key={s} className="chip">✓ {s}</span>)}
            </div>
          </div>
        </window.Tile>
      </div>
    );
  }

  function Sentiment() {
    return (
      <div className="grid cols-12" style={{ marginTop: 14 }}>
        <window.Tile title="Sentiment by holding" className="span-8 hero">
          <table className="dtable">
            <thead><tr><th>Symbol</th><th>Score</th><th className="num">Articles</th><th>Trend</th></tr></thead>
            <tbody>
              {[
                ['NVDA','+0.72', 48, 'pos'],
                ['AAPL','+0.58', 36, 'pos'],
                ['MSFT','+0.41', 28, 'pos'],
                ['GOOGL','+0.18', 22, 'neu'],
                ['META','+0.04', 19, 'neu'],
                ['TSLA','-0.34', 41, 'neg'],
                ['AMD', '-0.21', 24, 'neg'],
              ].map(([s, score, n, tone]) => {
                const numScore = parseFloat(score);
                return (
                  <tr key={s}>
                    <td className="sym">{s}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: 240 }}>
                        <div style={{ position: 'relative', height: 8, flex: 1, background: 'var(--surface-3)', borderRadius: 4 }}>
                          <div style={{ position: 'absolute', top: 0, left: '50%', height: '100%', width: 1, background: 'var(--ink-4)' }} />
                          <div style={{
                            position: 'absolute',
                            left: numScore >= 0 ? '50%' : undefined,
                            right: numScore < 0 ? '50%' : undefined,
                            top: 0, height: '100%',
                            width: (Math.abs(numScore) * 50) + '%',
                            background: numScore >= 0 ? 'var(--pos)' : 'var(--neg)',
                            borderRadius: 4,
                          }} />
                        </div>
                        <span className="mono" style={{ fontSize: 11, color: numScore >= 0 ? 'var(--pos)' : 'var(--neg)', width: 42, textAlign: 'right', fontWeight: 500 }}>{score}</span>
                      </div>
                    </td>
                    <td className="num mono">{n}</td>
                    <td><window.Badge tone={tone === 'pos' ? 'pos' : tone === 'neg' ? 'neg' : ''}>{tone === 'pos' ? 'Rising' : tone === 'neg' ? 'Falling' : 'Stable'}</window.Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </window.Tile>
        <window.Tile title="Aggregate" className="span-4">
          <div className="kpi-label">Book sentiment</div>
          <div className="kpi-value" style={{ color: 'var(--pos)' }}>+0.34</div>
          <div className="kpi-delta pos">▲ +0.08 (7d)</div>
          <div style={{ marginTop: 14, fontSize: 11.5, lineHeight: 1.7, color: 'var(--ink-3)' }}>
            Based on <strong style={{ color: 'var(--ink-2)' }}>218 articles</strong> across 14 sources in the last 24 hours, weighted by your position sizes.
          </div>
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--stroke-3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 11.5 }}>
              <span className="muted">Most positive</span><span className="sym">NVDA</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 11.5 }}>
              <span className="muted">Most negative</span><span className="sym">TSLA</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 11.5 }}>
              <span className="muted">Most volatile</span><span className="sym">META</span>
            </div>
          </div>
        </window.Tile>
      </div>
    );
  }

  Object.assign(window, { AiScreen });
})();
