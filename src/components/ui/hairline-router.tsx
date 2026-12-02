"use client";

import type { ComponentProps, CSSProperties } from "react";
import { Router } from "@lucasmarkes/hairline/react";

/**
 * hairline, wearing your theme. The wifi router figure from
 * @lucasmarkes/hairline: its antennas lean toward the pointer, the nearest
 * the most and the others less the further away, with the palette mapped to
 * shadcn's tokens, so it follows light, dark and whatever you have made of
 * them. A `style` you pass wins over the mapping.
 *
 * Docs: https://hairline.lucasmarkes.com
 */
const tokens = {
  "--hairline-plate": "var(--background, #fbf7ef)",
  "--hairline-hi": "var(--foreground, #1e1b18)",
  "--hairline-edge": "var(--muted-foreground, #3a352f)",
  "--hairline-mid":
    "color-mix(in oklab, var(--muted-foreground, #5c564d) 55%, var(--background, #fbf7ef))",
  "--hairline-lo": "var(--border, #c9bda9)",
} as CSSProperties;

export default function HairlineRouter({
  style,
  ...props
}: ComponentProps<typeof Router>) {
  return <Router style={{ ...tokens, ...style }} {...props} />;
}
