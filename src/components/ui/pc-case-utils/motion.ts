export type Spring = {
  x: number;
  v: number;
  to: number;
  k: number;
  d: number;
  eps: number;
};

export function spring(x = 0, k = 120, d = 18, eps = 0.002): Spring {
  return { x, v: 0, to: x, k, d, eps };
}

export function stepSpring(s: Spring, dt: number): boolean {
  const sub = Math.min(dt, 0.05) / 4;
  for (let i = 0; i < 4; i++) {
    const a = -s.k * (s.x - s.to) - s.d * s.v;
    s.v += a * sub;
    s.x += s.v * sub;
  }
  if (Math.abs(s.x - s.to) < s.eps && Math.abs(s.v) < s.eps) {
    s.x = s.to;
    s.v = 0;
    return false;
  }
  return true;
}

export function stepAll(springs: Spring[], dt: number): boolean {
  let moving = false;
  for (const s of springs) {
    if (stepSpring(s, dt)) moving = true;
  }
  return moving;
}
