const US_SPORT_KEYWORDS = {
  NFL: [/\bnfl\b/, /\bfootball\b/, /\bsuper bowl\b/],
  NBA: [/\bnba\b/, /\bbasketball\b/],
  MLB: [/\bmlb\b/, /\bbaseball\b/, /\bworld series\b/],
  NHL: [/\bnhl\b/, /\bhockey\b/, /\bstanley cup\b/],
  NCAA: [/\bncaa\b/, /\bcollege\b/, /\bmarch madness\b/, /\bcfb\b/, /\bcbb\b/],
};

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

export function detectUsSport(input) {
  const text = normalizeText(input);
  for (const [sport, patterns] of Object.entries(US_SPORT_KEYWORDS)) {
    if (patterns.some((re) => re.test(text))) return sport;
  }
  return null;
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
