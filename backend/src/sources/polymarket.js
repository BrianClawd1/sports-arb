import axios from "axios";
import { detectUsSport, impliedProbFromPrice, normalizeText } from "../utils.js";

const baseURL = process.env.POLYMARKET_API_BASE || "https://gamma-api.polymarket.com";

export async function fetchPolymarketSportsMarkets() {
  const client = axios.create({ baseURL, timeout: 15000 });

  const { data } = await client.get("/markets", {
    params: {
      active: true,
      closed: false,
      limit: 1000,
      tag: "sports",
    },
  });

  const markets = data || [];

  return markets
    .map((m) => {
      const title = m.question || m.title || "";
      const sport = detectUsSport(`${title} ${(m.tags || []).join(" ")}`);
      if (!sport) return null;

      const outcomes = [];

      if (Array.isArray(m.outcomes) && Array.isArray(m.outcomePrices)) {
        for (let i = 0; i < m.outcomes.length; i += 1) {
          outcomes.push({
            label: String(m.outcomes[i]).toLowerCase(),
            prob: impliedProbFromPrice(m.outcomePrices[i]),
          });
        }
      } else {
        outcomes.push({ label: "yes", prob: impliedProbFromPrice(m.lastTradePrice) });
        outcomes.push({ label: "no", prob: null });
      }

      return {
        source: "polymarket",
        id: String(m.id || m.questionID || m.slug),
        sport,
        title,
        key: normalizeText(title),
        updatedAt: m.updatedAt || m.updated_at || null,
        outcomes,
        raw: m,
      };
    })
    .filter(Boolean);
}
