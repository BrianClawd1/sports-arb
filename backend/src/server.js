import "dotenv/config";
import express from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { logger } from "./logger.js";
import { fetchKalshiSportsMarkets } from "./sources/kalshi.js";
import { fetchPolymarketSportsMarkets } from "./sources/polymarket.js";
import { findOpportunities } from "./arb.js";

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(pinoHttp({ logger }));

async function loadMarkets() {
  const [kalshiResult, polymarketResult] = await Promise.allSettled([
    fetchKalshiSportsMarkets(),
    fetchPolymarketSportsMarkets(),
  ]);

  const errors = {};
  const kalshi = kalshiResult.status === "fulfilled" ? kalshiResult.value : [];
  const polymarket = polymarketResult.status === "fulfilled" ? polymarketResult.value : [];

  if (kalshiResult.status === "rejected") errors.kalshi = kalshiResult.reason?.message || "fetch_failed";
  if (polymarketResult.status === "rejected") errors.polymarket = polymarketResult.reason?.message || "fetch_failed";

  return { kalshi, polymarket, errors };
}

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "sports-arb-backend" });
});

app.get("/markets", async (req, res) => {
  try {
    const source = req.query.source;
    const sport = String(req.query.sport || "").toUpperCase();
    const { kalshi, polymarket, errors } = await loadMarkets();

    let markets = [...kalshi, ...polymarket];
    if (source === "kalshi") markets = kalshi;
    if (source === "polymarket") markets = polymarket;
    if (sport) markets = markets.filter((m) => m.sport === sport);

    res.json({
      ok: true,
      counts: { kalshi: kalshi.length, polymarket: polymarket.length, total: markets.length },
      sourceErrors: errors,
      markets,
    });
  } catch (error) {
    logger.error({ error }, "failed to fetch markets");
    res.status(500).json({ ok: false, error: error.message || "unknown_error" });
  }
});

app.get("/opportunities", async (req, res) => {
  try {
    const { kalshi, polymarket, errors } = await loadMarkets();

    const opportunities = findOpportunities(kalshi, polymarket, {
      minEdgePercent: Number(req.query.minEdge ?? process.env.MIN_EDGE_PERCENT ?? 2),
      bankroll: Number(req.query.bankroll ?? process.env.DEFAULT_BANKROLL ?? 100),
      maxAgeSec: Number(req.query.maxAgeSec ?? process.env.MAX_MARKET_AGE_SEC ?? 300),
      minMatchScore: Number(req.query.minMatchScore ?? process.env.MIN_MATCH_SCORE ?? 0.52),
    });

    res.json({
      ok: true,
      counts: { kalshi: kalshi.length, polymarket: polymarket.length, opportunities: opportunities.length },
      sourceErrors: errors,
      opportunities,
    });
  } catch (error) {
    logger.error({ error }, "failed to compute opportunities");
    res.status(500).json({ ok: false, error: error.message || "unknown_error" });
  }
});

const port = Number(process.env.PORT || 8787);
app.listen(port, () => {
  logger.info({ port }, "sports-arb backend listening");
});
