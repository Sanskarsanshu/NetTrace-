export type Vec3 = [number, number, number];
export type Vec2 = [number, number];

export function projectIso(p: Vec3, az = 45): Vec2 {
  const rad = (az * Math.PI) / 180;
  const ca = Math.cos(rad);
  const sa = Math.sin(rad);
  const rx = p[0] * ca - p[1] * sa;
  const ry = p[0] * sa + p[1] * ca;
  return [rx, (ry - p[2] * 1.15) * 0.62];
}
