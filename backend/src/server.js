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

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "sports-arb-backend" });
});

app.get("/opportunities", async (_req, res) => {
  try {
    const minEdge = Number(process.env.MIN_EDGE_PERCENT || 2);
    const [kalshi, polymarket] = await Promise.all([
      fetchKalshiSportsMarkets(),
      fetchPolymarketSportsMarkets(),
    ]);

    const opportunities = findOpportunities(kalshi, polymarket, minEdge);

    res.json({
      ok: true,
      counts: { kalshi: kalshi.length, polymarket: polymarket.length, opportunities: opportunities.length },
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
