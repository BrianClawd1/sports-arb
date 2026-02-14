import { calcArb, normalizeText } from "./utils.js";

function pickYesNo(outcomes) {
  const yes = outcomes.find((o) => normalizeText(o.label) === "yes");
  const no = outcomes.find((o) => normalizeText(o.label) === "no");
  return { yes, no };
}

export function findOpportunities(kalshiMarkets, polymarketMarkets, minEdgePercent = 2) {
  const opportunities = [];

  for (const k of kalshiMarkets) {
    const p = polymarketMarkets.find((pm) => pm.key && pm.key === k.key);
    if (!p) continue;

    const kSide = pickYesNo(k.outcomes);
    const pSide = pickYesNo(p.outcomes);

    if (kSide.yes?.prob != null && pSide.no?.prob != null) {
      const arb = calcArb(kSide.yes.prob, pSide.no.prob);
      if (arb?.edgePercent >= minEdgePercent) {
        opportunities.push({
          pair: "kalshi_yes + polymarket_no",
          edgePercent: Number(arb.edgePercent.toFixed(2)),
          totalImplied: Number(arb.totalImplied.toFixed(4)),
          kalshi: { id: k.id, title: k.title, yesProb: kSide.yes.prob },
          polymarket: { id: p.id, title: p.title, noProb: pSide.no.prob },
        });
      }
    }

    if (kSide.no?.prob != null && pSide.yes?.prob != null) {
      const arb = calcArb(kSide.no.prob, pSide.yes.prob);
      if (arb?.edgePercent >= minEdgePercent) {
        opportunities.push({
          pair: "kalshi_no + polymarket_yes",
          edgePercent: Number(arb.edgePercent.toFixed(2)),
          totalImplied: Number(arb.totalImplied.toFixed(4)),
          kalshi: { id: k.id, title: k.title, noProb: kSide.no.prob },
          polymarket: { id: p.id, title: p.title, yesProb: pSide.yes.prob },
        });
      }
    }
  }

  return opportunities.sort((a, b) => b.edgePercent - a.edgePercent);
}
