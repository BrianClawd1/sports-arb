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

## Notes on matching logic
Current MVP matches markets by normalized title text (`key`).
For stronger matching, next upgrades:
- Team-name extraction + fuzzy matching
- Event datetime tolerance windows
- League-specific parsers for NBA/NFL/NHL/MLB
- Liquidity/size filters before showing opportunities

## API response shape
`GET /opportunities`
```json
{
  "ok": true,
  "counts": { "kalshi": 0, "polymarket": 0, "opportunities": 0 },
  "opportunities": [
    {
      "pair": "kalshi_yes + polymarket_no",
      "edgePercent": 2.47,
      "totalImplied": 0.9753,
      "kalshi": { "id": "...", "title": "...", "yesProb": 0.44 },
      "polymarket": { "id": "...", "title": "...", "noProb": 0.53 }
    }
  ]
}
```
