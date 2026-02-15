import { normalizeText } from "../utils.js";

function tokenSet(input) {
  return new Set(normalizeText(input).split(" ").filter(Boolean));
}

export function jaccardSimilarity(a, b) {
  const aSet = tokenSet(a);
  const bSet = tokenSet(b);
  if (!aSet.size || !bSet.size) return 0;

  let intersection = 0;
  for (const token of aSet) {
    if (bSet.has(token)) intersection += 1;
  }

  const union = new Set([...aSet, ...bSet]).size;
  return union === 0 ? 0 : intersection / union;
}

export function isLikelyMatch(kalshiMarket, polymarketMarket, threshold = 0.52) {
  if (!kalshiMarket?.title || !polymarketMarket?.title) return false;
  if (kalshiMarket.sport !== polymarketMarket.sport) return false;
  const score = jaccardSimilarity(kalshiMarket.title, polymarketMarket.title);
  return score >= threshold;
}

export function matchMarkets(kalshiMarkets, polymarketMarkets, threshold = 0.52) {
  const matches = [];

  for (const k of kalshiMarkets) {
    let best = null;
    let bestScore = 0;

    for (const p of polymarketMarkets) {
      if (k.sport !== p.sport) continue;
      const score = jaccardSimilarity(k.title, p.title);
      if (score > bestScore) {
        bestScore = score;
        best = p;
      }
    }

    if (best && bestScore >= threshold) {
      matches.push({ kalshi: k, polymarket: best, matchScore: bestScore });
    }
  }

  return matches;
}
