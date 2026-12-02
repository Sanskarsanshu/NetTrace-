import { phone, type Figure, type HairlineOptions } from "@lucasmarkes/hairline";

export type { Figure, HairlineOptions };

export function create(
  _config: {
    id: string;
    label: string;
    rest: string;
    engine: unknown;
  },
  el: HTMLElement,
  options?: HairlineOptions,
): Figure {
  return phone(el, options);
}
