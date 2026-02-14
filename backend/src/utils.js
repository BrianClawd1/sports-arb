export function impliedProbFromPrice(price) {
  if (price === null || price === undefined) return null;
  const numeric = Number(price);
  if (Number.isNaN(numeric)) return null;
  if (numeric > 1) return numeric / 100; // cents -> probability
  return numeric;
}

export function normalizeText(input) {
  return String(input || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function calcArb(probA, probB) {
  if (probA === null || probB === null) return null;
  const total = probA + probB;
  if (total >= 1) return null;
  return {
    totalImplied: total,
    edge: 1 - total,
    edgePercent: (1 - total) * 100,
  };
}
