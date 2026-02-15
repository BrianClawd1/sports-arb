export function confidenceScore({ edgePercent, matchScore, kalshiFresh, polymarketFresh, kalshiLiquidity, polymarketLiquidity }) {
  const edgePart = Math.min(1, Math.max(0, edgePercent / 5));
  const matchPart = Math.min(1, Math.max(0, matchScore || 0));
  const freshnessPart = kalshiFresh && polymarketFresh ? 1 : 0.6;

  const liqA = Math.min(1, (kalshiLiquidity || 0) / 5000);
  const liqB = Math.min(1, (polymarketLiquidity || 0) / 5000);
  const liquidityPart = Math.max(0.2, (liqA + liqB) / 2);

  const score = 0.35 * edgePart + 0.35 * matchPart + 0.15 * freshnessPart + 0.15 * liquidityPart;
  return Number((score * 100).toFixed(1));
}
