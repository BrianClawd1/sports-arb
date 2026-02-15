import axios from "axios";
import { detectUsSport, impliedProbFromPrice, normalizeText } from "../utils.js";

const baseURL = process.env.KALSHI_API_BASE || "https://trading-api.kalshi.com/trade-api/v2";

export async function fetchKalshiSportsMarkets() {
  const headers = {};
  if (process.env.KALSHI_API_KEY) headers.Authorization = `Bearer ${process.env.KALSHI_API_KEY}`;

  const client = axios.create({ baseURL, timeout: 15000, headers });

  try {
    const { data } = await client.get("/markets", {
      params: {
        status: "open",
        limit: 1000,
      },
    });

    const markets = data?.markets || data || [];

    return markets
      .map((m) => {
        const title = m.title || m.subtitle || "";
        const sport = detectUsSport(`${title} ${m.category || ""} ${m.event_ticker || ""}`);
        if (!sport) return null;

        return {
          source: "kalshi",
          id: m.ticker || m.id,
          sport,
          title,
          key: normalizeText(title),
          updatedAt: m.updated_time || m.last_updated_time || null,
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
        };
      })
      .filter(Boolean);
  } catch (error) {
    if (error?.response?.status === 401) {
      return [];
    }
    throw error;
  }
}
