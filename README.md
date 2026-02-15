# Sports Arb Scanner (US) — Kalshi + Polymarket

Web app that scans open US sports prediction markets and surfaces possible cross-exchange arbitrage edges.

## Stack
- Backend: Node + Express (`backend/`)
- Frontend: React + Vite (`frontend/`)
- Deploy: Render (API) + Vercel (UI)

## Important
- This is a **market-data monitoring tool**, not auto-betting.
- Exchange API shapes can change; adapters are isolated in:
  - `backend/src/sources/kalshi.js`
  - `backend/src/sources/polymarket.js`
- If Kalshi returns 401 in your environment, set `KALSHI_API_KEY` in backend env.

## Local Run

### 1) Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
API: `http://localhost:8787/opportunities`

### 2) Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
UI: `http://localhost:5173`

## Deploy

### Render (backend)
1. Push repo to GitHub.
2. In Render: New + Blueprint and select `render.yaml`.
3. Set `CORS_ORIGIN` to your Vercel URL.
4. Deploy.

### Vercel (frontend)
1. Import `frontend/` as project root.
2. Add env var `VITE_API_BASE=https://<your-render-url>`
3. Deploy.

## Upgraded matching & arb engine
This project now includes a stronger MVP inspired by common public arbitrage-tool patterns:
- Title similarity matching (`jaccard`) instead of exact-key only
- Match confidence score (`0-100`)
- Optional stale-market filter (`MAX_MARKET_AGE_SEC`)
- Stake split calculator by bankroll (`DEFAULT_BANKROLL`)
- Query-time tuning (`minEdge`, `bankroll`, `maxAgeSec`, `minMatchScore`)

Key files:
- `backend/src/engine/matching.js`
- `backend/src/engine/risk.js`
- `backend/src/engine/confidence.js`
- `backend/src/arb.js`

## API response shape
`GET /opportunities`
```json
{
  "ok": true,
  "counts": { "kalshi": 0, "polymarket": 0, "opportunities": 0 },
  "sourceErrors": {},
  "opportunities": [
    {
      "pair": "kalshi_yes + polymarket_no",
      "edgePercent": 2.47,
      "totalImplied": 0.9753,
      "confidence": 81.2,
      "matchScore": 0.71,
      "stakes": {
        "bankroll": 100,
        "stakeA": 45.11,
        "stakeB": 54.89,
        "expectedProfit": 2.47
      },
      "kalshi": { "id": "...", "sport": "NBA", "title": "...", "yesProb": 0.44 },
      "polymarket": { "id": "...", "sport": "NBA", "title": "...", "noProb": 0.53 }
    }
  ]
}
```

## Compliance note
Use public/official endpoints and rate-limit conservatively. This implementation is architectural inspiration from publicly documented arbitrage workflows, not proprietary code reuse.
