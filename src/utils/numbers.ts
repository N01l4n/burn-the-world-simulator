const SUFFIXES = [
  '', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc',
  'Ud', 'Dd', 'Td', 'Qad', 'Qid', 'Sxd', 'Spd', 'Ocd', 'Nod', 'Vg'
];

export function safeNum(n: number, fallback = 0): number {
  if (!Number.isFinite(n) || Number.isNaN(n)) return fallback;
  return Math.min(1e300, Math.max(-1e300, n));
}

export function clampNum(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, safeNum(n, min)));
}

export function formatNumber(value: number, decimals = 2): string {
  const n = safeNum(value, 0);
  if (Math.abs(n) < 1000) {
    if (Number.isInteger(n)) return String(n);
    return n >= 100 ? Math.floor(n).toString() : n.toFixed(n < 10 ? 1 : 0);
  }
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  const tier = Math.floor(Math.log10(abs) / 3);
  if (tier < SUFFIXES.length) {
    const scaled = abs / Math.pow(10, tier * 3);
    const d = scaled >= 100 ? 1 : decimals;
    const str = scaled.toFixed(d).replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1');
    return `${sign}${str}${SUFFIXES[tier]}`;
  }
  return `${sign}${abs.toExponential(2)}`;
}

export function geometricCost(base: number, mult: number, currentLevel: number, count: number): number {
  if (count <= 0) return 0;
  const start = base * Math.pow(mult, currentLevel);
  if (Math.abs(mult - 1) < 1e-9) return safeNum(start * count, 1e300);
  const total = start * ((Math.pow(mult, count) - 1) / (mult - 1));
  return safeNum(Math.ceil(total), 1e300);
}

export function maxAffordableLevels(
  base: number,
  mult: number,
  currentLevel: number,
  maxLevel: number,
  budget: number
): { count: number; cost: number } {
  const remaining = Math.max(0, maxLevel - currentLevel);
  if (remaining <= 0 || budget <= 0) return { count: 0, cost: 0 };
  const firstCost = Math.ceil(base * Math.pow(mult, currentLevel));
  if (budget < firstCost) return { count: 0, cost: firstCost };

  let lo = 1;
  let hi = remaining;
  let best = 1;
  let bestCost = firstCost;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const c = geometricCost(base, mult, currentLevel, mid);
    if (c <= budget) {
      best = mid;
      bestCost = c;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return { count: best, cost: bestCost };
}
