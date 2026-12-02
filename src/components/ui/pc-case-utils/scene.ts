import type { Vec3 } from "./iso";
import type { Mesh } from "./mesh";

export type Drawable = {
  mesh: Mesh;
  shade?: boolean;
  smooth?: boolean;
  part?: string;
  cls?: string;
  bias?: number;
};

export type Stroke = {
  pts: Vec3[];
  cls?: string;
  part?: string;
  bias?: number;
};

export function isDrawable(item: Drawable | Stroke): item is Drawable {
  return "mesh" in item;
}
