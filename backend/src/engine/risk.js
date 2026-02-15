export function extractLiquidity(raw = {}) {
  const candidates = [
    raw.liquidity,
    raw.volume,
    raw.open_interest,
    raw.openInterest,
    raw.totalVolume,
  ];
  for (const c of candidates) {
    const n = Number(c);
    if (!Number.isNaN(n) && n > 0) return n;
  }
  return null;
}

export function isFresh(updatedAt, maxAgeSec = 300) {
  if (!updatedAt) return true;
  const t = new Date(updatedAt).getTime();
  if (Number.isNaN(t)) return true;
  return Date.now() - t <= maxAgeSec * 1000;
}

export function calcStakes(probA, probB, bankroll = 100) {
  const total = probA + probB;
  if (!bankroll || bankroll <= 0 || total >= 1) return null;

  const stakeA = (bankroll * probA) / total;
  const stakeB = (bankroll * probB) / total;
  const grossReturn = bankroll / total;
  const profit = grossReturn - bankroll;

  return {
    bankroll: Number(bankroll.toFixed(2)),
    stakeA: Number(stakeA.toFixed(2)),
    stakeB: Number(stakeB.toFixed(2)),
    expectedProfit: Number(profit.toFixed(2)),
  };
}
