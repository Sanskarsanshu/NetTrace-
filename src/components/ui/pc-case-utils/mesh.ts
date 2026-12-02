import type { Vec3 } from "./iso";

export type Face = Vec3[];
export type Mesh = {
  faces: Face[];
};

export function box(
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
): Mesh {
  const v000: Vec3 = [x0, y0, z0];
  const v100: Vec3 = [x1, y0, z0];
  const v110: Vec3 = [x1, y1, z0];
  const v010: Vec3 = [x0, y1, z0];
  const v001: Vec3 = [x0, y0, z1];
  const v101: Vec3 = [x1, y0, z1];
  const v111: Vec3 = [x1, y1, z1];
  const v011: Vec3 = [x0, y1, z1];
  return {
    faces: [
      [v000, v100, v110, v010],
      [v001, v101, v111, v011],
      [v000, v100, v101, v001],
      [v010, v110, v111, v011],
      [v000, v010, v011, v001],
      [v100, v110, v111, v101],
    ],
  };
}

export function cylinder(
  cx: number,
  cy: number,
  z0: number,
  r: number,
  h: number,
  segments = 16,
): Mesh {
  const top: Vec3[] = [];
  const bot: Vec3[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    bot.push([x, y, z0]);
    top.push([x, y, z0 + h]);
  }
  const faces: Face[] = [bot, top];
  for (let i = 0; i < segments; i++) {
    const n = (i + 1) % segments;
    faces.push([bot[i]!, bot[n]!, top[n]!, top[i]!]);
  }
  return { faces };
}

export function translate(m: Mesh, d: Vec3): Mesh {
  return {
    faces: m.faces.map((f) =>
      f.map(([x, y, z]): Vec3 => [x + d[0], y + d[1], z + d[2]]),
    ),
  };
}

export function rotateX(m: Mesh, angle: number, pivot: Vec3 = [0, 0, 0]): Mesh {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return {
    faces: m.faces.map((f) =>
      f.map(([x, y, z]): Vec3 => {
        const dy = y - pivot[1];
        const dz = z - pivot[2];
        return [x, pivot[1] + dy * c - dz * s, pivot[2] + dy * s + dz * c];
      }),
    ),
  };
}

export function rotateY(m: Mesh, angle: number, pivot: Vec3 = [0, 0, 0]): Mesh {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return {
    faces: m.faces.map((f) =>
      f.map(([x, y, z]): Vec3 => {
        const dx = x - pivot[0];
        const dz = z - pivot[2];
        return [pivot[0] + dx * c + dz * s, y, pivot[2] - dx * s + dz * c];
      }),
    ),
  };
}
