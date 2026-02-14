import axios from "axios";
import { impliedProbFromPrice, normalizeText } from "../utils.js";

const baseURL = process.env.KALSHI_API_BASE || "https://trading-api.kalshi.com/trade-api/v2";

export async function fetchKalshiSportsMarkets() {
  // NOTE: endpoint shape may vary by account/permissions; update parser if needed.
  const client = axios.create({ baseURL, timeout: 15000 });

  const { data } = await client.get("/markets", {
    params: {
      status: "open",
      limit: 1000,
      event_ticker: "SPORTS",
    },
  });

  const markets = data?.markets || data || [];

  return markets.map((m) => ({
    source: "kalshi",
    id: m.ticker || m.id,
    title: m.title || m.subtitle || "",
    key: normalizeText(m.title || m.subtitle || ""),
    outcomes: [
      {
        label: "yes",
        prob: impliedProbFromPrice(m.yes_ask ?? m.yes_bid ?? m.last_price),
      },
      {
        label: "no",
        prob: impliedProbFromPrice(m.no_ask ?? m.no_bid),
      },
    ],
    raw: m,
  }));
}
