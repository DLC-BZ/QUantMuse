# EliosQuant — Deployment & Setup

This document covers how to run EliosQuant locally and how to deploy it to Railway. Read it alongside `README.md` (product features) and `FRONTEND_BRIEF.md` (frontend design brief).

---

## 1. What this repo ships

EliosQuant is a Python quantitative-trading system. The runnable surfaces are:

| Entry point | What it starts | Port | Notes |
|---|---|---|---|
| `data_service/web/api_server.py` (factory `create_app`) | **FastAPI REST API** + served HTML shell | `$PORT` / 8000 | Primary production entry. Stubbed responses if heavy deps absent. |
| `run_web_simple.py` | Minimal FastAPI dashboard (inline HTML) | `$PORT` / 8000 | Zero-feature fallback — works with only `fastapi` + `uvicorn`. |
| `run_dashboard.py` | Streamlit data-science dashboard | 8501 | Separate service; needs `pip install -e .[visualization]`. |
| `main.py` | CLI demo (fetches Binance BTC data) | — | Not a server. |
| `demo_charts_websocket.py` | Chart + WebSocket demo | — | Standalone script. |

The C++ engine in `backend/` builds with CMake and is **not** wired into the Python web layer yet.

### HTTP surface (served by `create_app`)

```
GET    /                         → HTML shell (loads /static/js/app.js)
GET    /api/health               → {status, timestamp}
GET    /api/system/status        → system metrics
GET    /api/strategies           → list of available strategies
POST   /api/backtest/run         → run a backtest (currently stubbed)
POST   /api/factors/analyze      → factor analysis (stubbed)
POST   /api/ai/analyze           → sentiment / LLM text analysis
GET    /api/market/data/{symbol} → historical prices
GET    /api/portfolio/status     → portfolio snapshot
GET    /api/trades/recent        → recent trades
GET    /static/*                 → static assets (CSS/JS/images)
```

There is no WebSocket endpoint yet. Real-time support exists in `data_service/realtime/` but is not wired to FastAPI — adding `@app.websocket("/ws")` is tracked as a frontend dependency in `FRONTEND_BRIEF.md`.

---

## 2. Local setup

Requires Python 3.11 (3.8+ works, but 3.11 matches CI / Railway).

```bash
# Minimal: just enough to run the API with stubbed data
pip install -r requirements.txt

# Full install with AI / visualization / realtime extras
pip install -e .[ai,visualization,realtime,web]
```

Run the server exactly the way Railway will:

```bash
python -m uvicorn data_service.web.api_server:create_app --factory \
    --host 0.0.0.0 --port 8000
```

Smoke test:

```bash
curl http://localhost:8000/api/health
curl http://localhost:8000/api/strategies
open http://localhost:8000/
```

Run tests:

```bash
pytest tests/ -v
```

---

## 3. Environment variables

All optional; the app boots without any of them (with stubbed responses).

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8000` | Port to bind. Railway injects this. |
| `HOST` | `0.0.0.0` | Bind address. |
| `CORS_ORIGINS` | `*` | Comma-separated allowed origins. Set this in prod. |
| `DATABASE_URL` | — | Postgres connection string (if using Postgres storage). |
| `REDIS_URL` | — | Redis connection for caching. |
| `BINANCE_API_KEY` / `BINANCE_SECRET_KEY` | — | Binance market data & trading. |
| `OPENAI_API_KEY` | — | LLM / sentiment analysis features. |
| `ALPHA_VANTAGE_API_KEY` | — | Historical stock data. |

Legacy behaviour: the codebase also reads from `config.json` (see `config.example.json`). Prefer env vars for Railway; keep `config.json` for local dev only. It is gitignored.

---

## 4. Deploying to Railway

Config files shipped in the repo:

- `railway.toml` — service config (build, start command, healthcheck)
- `nixpacks.toml` — build plan (pins Python 3.11, installs requirements.txt)
- `Procfile` — start command fallback
- `requirements.txt` — runtime deps (lean; heavy AI/viz extras excluded)

### First-time deploy

1. **Create a new Railway project** pointing at this repo.
2. Railway auto-detects `railway.toml` + `nixpacks.toml`. No manual build config needed.
3. **Set environment variables** in the Railway dashboard (at minimum: `CORS_ORIGINS` for your frontend domain; API keys as needed).
4. Deploy. Railway binds `$PORT` automatically.
5. Verify: `curl https://<your-service>.up.railway.app/api/health` → `{"status":"healthy",...}`.

Railway will run:

```
python -m uvicorn data_service.web.api_server:create_app --factory \
    --host 0.0.0.0 --port $PORT
```

Healthcheck hits `/api/health` every 30 s.

### Adding Postgres / Redis

Click **+ New → Database → Postgres** (or Redis) in the Railway project. Railway exposes `DATABASE_URL` / `REDIS_URL` to the service automatically — `data_service/storage/database_manager.py` needs a small change to read from `DATABASE_URL` (see "Known gaps" below).

### Worker / ML service

Don't run heavy AI (torch/transformers) in the web container — it blows up build time and memory. Create a second Railway service from the same repo with:

- `requirements.txt` extended with `.[ai]` extras, or a separate `requirements-ai.txt`
- Start command: a worker script (to be written) that consumes backtest / sentiment jobs from a queue

### Streamlit dashboard

Streamlit runs on port 8501 and is a separate service. Either:

- Add a second Railway service with start command `python run_dashboard.py`, or
- Skip Streamlit in favour of the React frontend described in `FRONTEND_BRIEF.md`.

---

## 5. Known gaps before production

These are real issues to resolve — don't treat the audit as green:

1. **No env-var config loader.** `config.example.json` values are hard-coded; storage / fetchers don't read `DATABASE_URL`, `REDIS_URL`, or `*_API_KEY` yet. Need a thin `config.py` that prefers env vars and falls back to the JSON file.
2. **No DB migrations.** Tables are created on startup; schema changes will break. Add Alembic before persisting real data.
3. **Ephemeral filesystem.** Default SQLite path `data/trading_system.db` does not survive Railway restarts. Use Postgres in prod.
4. **No WebSocket endpoint.** Real-time data exists in `data_service/realtime/` but isn't exposed over HTTP. See `FRONTEND_BRIEF.md` §5.
5. **Backtest / factor / AI endpoints return stubs.** Wire them to the actual engines (`BacktestEngine`, `FactorCalculator`, `LLMIntegration`) — currently all responses are hard-coded sample data.
6. **No auth.** Every endpoint is unauthenticated. Add at least an API-key middleware before exposing publicly.
7. **CORS wildcard.** Change `CORS_ORIGINS` away from `*` for production.
8. **C++ engine unused.** `backend/` builds standalone and isn't called from Python. Either wire it up via pybind11 or delete.
