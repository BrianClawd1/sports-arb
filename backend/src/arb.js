import { calcArb, normalizeText } from "./utils.js";
import { confidenceScore } from "./engine/confidence.js";
import { matchMarkets } from "./engine/matching.js";
import { calcStakes, extractLiquidity, isFresh } from "./engine/risk.js";

function pickYesNo(outcomes) {
  const yes = outcomes.find((o) => normalizeText(o.label) === "yes");
  const no = outcomes.find((o) => normalizeText(o.label) === "no");
  return { yes, no };
}

export function findOpportunities(kalshiMarkets, polymarketMarkets, options = {}) {
  const minEdgePercent = Number(options.minEdgePercent ?? 2);
  const bankroll = Number(options.bankroll ?? 100);
  const maxAgeSec = Number(options.maxAgeSec ?? 300);
  const minMatchScore = Number(options.minMatchScore ?? 0.52);

  const opportunities = [];
  const matched = matchMarkets(kalshiMarkets, polymarketMarkets, minMatchScore);

  for (const row of matched) {
    const { kalshi: k, polymarket: p, matchScore } = row;

    const kSide = pickYesNo(k.outcomes || []);
    const pSide = pickYesNo(p.outcomes || []);

    const kalshiFresh = isFresh(k.updatedAt, maxAgeSec);
    const polymarketFresh = isFresh(p.updatedAt, maxAgeSec);
    if (!kalshiFresh || !polymarketFresh) continue;

    const kalshiLiquidity = extractLiquidity(k.raw);
    const polymarketLiquidity = extractLiquidity(p.raw);

    const legs = [
      {
        key: "kalshi_yes + polymarket_no",
        a: kSide.yes?.prob,
        b: pSide.no?.prob,
        kalshiField: "yesProb",
        polymarketField: "noProb",
      },
      {
        key: "kalshi_no + polymarket_yes",
        a: kSide.no?.prob,
        b: pSide.yes?.prob,
        kalshiField: "noProb",
        polymarketField: "yesProb",
      },
    ];

    for (const leg of legs) {
      const arb = calcArb(leg.a, leg.b);
      if (!arb || arb.edgePercent < minEdgePercent) continue;

      const stakes = calcStakes(leg.a, leg.b, bankroll);
      const confidence = confidenceScore({
        edgePercent: arb.edgePercent,
        matchScore,
        kalshiFresh,
        polymarketFresh,
        kalshiLiquidity,
        polymarketLiquidity,
      });

      opportunities.push({
        pair: leg.key,
        edgePercent: Number(arb.edgePercent.toFixed(2)),
        totalImplied: Number(arb.totalImplied.toFixed(4)),
        confidence,
        matchScore: Number(matchScore.toFixed(3)),
        stakes,
        kalshi: {
          id: k.id,
          sport: k.sport,
          title: k.title,
          liquidity: kalshiLiquidity,
          [leg.kalshiField]: leg.a,
        },
        polymarket: {
          id: p.id,
          sport: p.sport,
          title: p.title,
          liquidity: polymarketLiquidity,
          [leg.polymarketField]: leg.b,
        },
      });
    }
  }

  return opportunities.sort((a, b) => b.edgePercent - a.edgePercent || b.confidence - a.confidence);
}
