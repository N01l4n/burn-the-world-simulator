export function hash2D(x: number, z: number, seed: number): number {
  let h = (x * 374761393 + z * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

export function smoothNoise2D(x: number, z: number, seed: number): number {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = x - xi;
  const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = zf * zf * (3 - 2 * zf);

  const a = hash2D(xi, zi, seed);
  const b = hash2D(xi + 1, zi, seed);
  const c = hash2D(xi, zi + 1, seed);
  const d = hash2D(xi + 1, zi + 1, seed);

  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function fbm2D(x: number, z: number, seed: number): number {
  let val = 0;
  let amp = 0.55;
  let freq = 0.055;
  for (let i = 0; i < 3; i++) {
    val += smoothNoise2D(x * freq, z * freq, seed + i * 19) * amp;
    freq *= 2.05;
    amp *= 0.48;
  }
  return val;
}

export function weightedPick<T extends { weight: number }>(items: T[], luckMult = 1): T {
  // Luck boosts rarer (lower weight) items smoothly
  const adjusted = items.map((item) => {
    const boost = item.weight < 25 ? Math.pow(luckMult, 0.7) : 1;
    return { item, w: item.weight * boost };
  });
  const total = adjusted.reduce((acc, a) => acc + a.w, 0);
  let r = Math.random() * total;
  for (const entry of adjusted) {
    r -= entry.w;
    if (r <= 0) return entry.item;
  }
  return items[0];
}
