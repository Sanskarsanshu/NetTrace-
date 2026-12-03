import { useEffect, useId, useRef, useState } from "react";
import {
  Box,
  Cursor,
  Plate,
  Press,
  playSound,
  project,
  Ripple,
  Signal,
  useDemoTap,
  type Vec3,
} from "react-isokit";
import {
  IsoGridBackground,
  useInteractiveSvgCamera,
} from "@/lib/use-interactive-svg-camera";

export type PacketCycle = "request" | "processing" | "response";
export type StoryStage = 0 | 1 | 2 | 3 | 4 | 5;
export type CidrPrefixBits = 24 | 16 | 8;

export interface DnsTarget {
  domain: string;
  ip: string;
  octets: readonly [number, number, number, number];
}

export const DNS_TARGETS: readonly DnsTarget[] = [
  {
    domain: "Example.com",
    ip: "192.128.168.43",
    octets: [192, 128, 168, 43],
  },
  {
    domain: "shop.example",
    ip: "203.0.113.7",
    octets: [203, 0, 113, 7],
  },
  {
    domain: "api.stripe.com",
    ip: "198.51.100.24",
    octets: [198, 51, 100, 24],
  },
];

const OCTET_TITLES = [
  "First Octet",
  "Second Octet",
  "Third Octet",
  "Fourth Octet",
] as const;

function to8BitBinary(value: number): string {
  return Math.max(0, Math.min(255, value)).toString(2).padStart(8, "0");
}

interface ConversionResult {
  ok: boolean;
  display: string;
  copyText: string;
}

function parseIpv4Octets(input: string): number[] | null {
  const trimmed = input.trim();
  // Reject if all 4 segments are 8-bit binary strings
  if (/^[01]{8}(\.[01]{8}){3}$/.test(trimmed)) return null;
  const parts = trimmed.split(".");
  if (parts.length !== 4) return null;
  const nums: number[] = [];
  for (const part of parts) {
    if (!/^(?:0|[1-9]\d*)$/.test(part)) return null;
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    nums.push(n);
  }
  return nums;
}

function parseIpv4Binary(input: string): number[] | null {
  const cleaned = input.replace(/^=\s*/, "").trim();
  let groups: string[] = [];
  if (/^[01]{32}$/.test(cleaned)) {
    groups = [
      cleaned.slice(0, 8),
      cleaned.slice(8, 16),
      cleaned.slice(16, 24),
      cleaned.slice(24, 32),
    ];
  } else {
    const parts = cleaned.split(/[\s.]+/);
    if (parts.length === 4 && parts.every((p) => /^[01]{8}$/.test(p))) {
      groups = parts;
    } else {
      return null;
    }
  }
  return groups.map((g) => parseInt(g, 2));
}

function convertToBinaryValue(input: string): ConversionResult {
  const cleaned = input.replace(/^=\s*/, "").trim();
  if (!cleaned || parseIpv4Binary(cleaned)) {
    return { ok: false, display: "Invalid", copyText: "Invalid" };
  }

  const ipv4 = parseIpv4Octets(cleaned);
  if (ipv4) {
    const bin = ipv4.map((n) => n.toString(2).padStart(8, "0")).join(".");
    return {
      ok: true,
      display: `= ${bin}`,
      copyText: bin,
    };
  }

  return { ok: false, display: "Invalid", copyText: "Invalid" };
}

function convertToIpValue(input: string): ConversionResult {
  const cleaned = input.replace(/^=\s*/, "").trim();
  if (!cleaned) {
    return { ok: false, display: "Invalid", copyText: "Invalid" };
  }

  const ipv4FromBin = parseIpv4Binary(cleaned);
  if (ipv4FromBin) {
    const ip = ipv4FromBin.join(".");
    return {
      ok: true,
      display: `= ${ip}`,
      copyText: ip,
    };
  }

  return { ok: false, display: "Invalid", copyText: "Invalid" };
}

/* ============================================================================
   1. LAPTOP STATION (From security-key.tsx) — Left Side (LX=0, LY=250)
   Screen bounds: X: [-310 .. -57], Y: [50 .. 272]
   ============================================================================ */
const LX = 0;
const LY = 250;

const L_BASE = { x: LX, y: LY, z: 0, w: 184, d: 108, h: 8 };
const L_DECK = { x: LX + 14, y: LY + 20, z: L_BASE.h, w: 104, d: 70, h: 7 };
const L_LID = {
  x: L_DECK.x,
  y: L_DECK.y,
  z: L_DECK.z + L_DECK.h,
  w: L_DECK.w,
  d: 4,
  h: 64,
};
const L_SCREEN = { x: 5, y: 5, w: L_LID.w - 10, h: 51 };
const L_PORT_Z = L_DECK.z + L_DECK.h / 2;
const L_KEY = {
  x: L_DECK.x + L_DECK.w + 4,
  y: LY + 54,
  z: L_PORT_Z - 2.8,
  w: 50,
  d: 24,
  h: 5.6,
};
const L_PLUG = {
  x: L_DECK.x + L_DECK.w,
  y: L_KEY.y + 9,
  z: L_PORT_Z - 1.5,
  w: 4,
  d: 6,
  h: 3,
};
const L_DISC = {
  x: L_KEY.x + 17,
  y: L_KEY.y + 4.5,
  z: L_KEY.z + L_KEY.h,
  w: 15,
  d: 15,
  h: 1.6,
};
const L_DISC_TOP: Vec3 = [
  L_DISC.x + L_DISC.w / 2,
  L_DISC.y + L_DISC.d / 2,
  L_DISC.z + L_DISC.h,
];
const L_KEYS = Array.from({ length: 36 }, (_, k) => ({
  k,
  x: 11.6 + (k % 12) * 6.8,
  y: 9 + Math.floor(k / 12) * 6.8,
}));

/* ============================================================================
   2. DNS RESOLVER SERVER RACK (From firewall-rack.tsx) — Center-Left (RX=215, RY=75)
   Moved slightly up-right so there is a wide, clean horizontal arrow gap from Laptop!
   Screen bounds: X: [32 .. 248], Y: [75 .. 265]
   ============================================================================ */
const RX = 215;
const RY = 75;

const R_BASE = { x: RX, y: RY, z: 0, w: 164, d: 112, h: 8 };
const R_RACK = { x: RX + 12, y: RY + 12, w: 132, d: 44 };
const POST = 7;
const R_PLINTH = {
  x: R_RACK.x,
  y: R_RACK.y,
  z: R_BASE.h,
  w: R_RACK.w,
  d: R_RACK.d,
  h: 6,
};
const RZ0 = R_PLINTH.z + R_PLINTH.h;
const R_UNIT = {
  x: R_RACK.x + POST,
  y: R_RACK.y + 1,
  w: R_RACK.w - 2 * POST,
  d: R_RACK.d - 2,
};
const R_LOWER = { ...R_UNIT, z: RZ0, h: 14 };
const R_FIREWALL = { ...R_UNIT, z: R_LOWER.z + R_LOWER.h + 1.5, h: 50 };
const R_CAP = {
  x: R_RACK.x,
  y: R_RACK.y,
  z: R_FIREWALL.z + R_FIREWALL.h + 1.5,
  w: R_RACK.w,
  d: R_RACK.d,
  h: 6,
};
const R_LEFT = {
  x: R_RACK.x,
  y: R_RACK.y,
  z: RZ0,
  w: POST,
  d: R_RACK.d,
  h: R_CAP.z - RZ0,
};
const R_RIGHT = { ...R_LEFT, x: R_RACK.x + R_RACK.w - POST };
const R_KEY = { x: RX + 98, y: RY + 78, z: R_BASE.h, w: 54, d: 22, h: 6 };
const R_LCD = { x: 7, y: 5, w: 60, h: 18 };
const R_SOCKET = { w: 9.2, h: 8.2, y: 33 };

const ACTIVE_PORTS = [1, 3, 5, 7] as const;
const ACTIVE_SET: ReadonlySet<number> = new Set(ACTIVE_PORTS);

const R_PORTS = Array.from({ length: 8 }, (_, k) => ({
  k,
  x: 7 + k * 13,
  activePort: ACTIVE_SET.has(k),
}));

/* ============================================================================
   3. FOUR ISOMETRIC OCTET CUBOIDS (192 . 128 . 168 . 43)
   Placed so their vertical center (Y ~ 180..275) aligns horizontally with
   the Laptop & DNS Server!
   ============================================================================ */
const CUBOID_W = 54;
const CUBOID_D = 54;
const CUBOID_H = 14;
const CUBOID_STEP_X = 64;
const CUBOID_START_X = 485;
const CUBOID_Y = -95;

const OCTET_CUBOIDS = Array.from({ length: 4 }, (_, idx) => ({
  idx,
  x: CUBOID_START_X + idx * CUBOID_STEP_X,
  y: CUBOID_Y,
  z: 0,
  w: CUBOID_W,
  d: CUBOID_D,
  h: CUBOID_H,
}));

/* ============================================================================
   4. CONNECTION PATHS & EXACT 2D SCREEN-SPACE CAMERA VIEWBOXES
   Instead of guessing 3D bounding points that distort vertical Y bounds,
   we compute exact 2D screen-space viewBoxes (x, y, width, height) at a
   consistent 2.25 aspect ratio so EVERY stage is dead-center & never clipped!
   ============================================================================ */
const LINK_LAPTOP_PT: Vec3 = [L_BASE.x + L_BASE.w - 6, L_BASE.y + 22, 16];
const LINK_DNS_PT: Vec3 = [R_BASE.x + 4, R_BASE.y + R_BASE.d - 14, 16];

const SIGNAL_OUT: readonly Vec3[] = [L_DISC_TOP, LINK_LAPTOP_PT, LINK_DNS_PT];
const SIGNAL_BACK: readonly Vec3[] = [
  LINK_DNS_PT,
  LINK_LAPTOP_PT,
  [L_LID.x + L_LID.w / 2, L_LID.y + L_LID.d, L_LID.z + L_LID.h / 2],
];

function makeScreenViewBox(
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  aspect = 2.25,
  pad = 24,
): string {
  const rawW = maxX - minX + pad * 2;
  const rawH = maxY - minY + pad * 2;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  let w = rawW;
  let h = rawH;
  if (w / h > aspect) {
    h = w / aspect;
  } else {
    w = h * aspect;
  }
  return `${(cx - w / 2).toFixed(2)} ${(cy - h / 2).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`;
}

// Exact screen coordinates for right-hand columns (computed once at module load)
const CUBOID_TOP_CENTERS = OCTET_CUBOIDS.map((c) =>
  project(c.x + c.w * 0.62, c.y + c.d * 0.15, c.z + c.h),
);
const CUBOID_BOTTOM_LEFT = OCTET_CUBOIDS.map((c) =>
  project(c.x, c.y + c.d, c.z + c.h / 2),
);

// Position the 4 rows of [First Octet (0-255)] -> [11000000] pills above-right of the 4 cuboids,
// matching the reference image where the elbow arrows go UP from each cuboid and turn RIGHT!
const BASE_ROW_Y = CUBOID_TOP_CENTERS[0][1] - 78; // ~112
const ROW_GAP_Y = 38; // Rows at Y = 112, 150, 188, 226 (Center Y = 169, matching Laptop & DNS Server!)
const LABEL_COL_X = CUBOID_TOP_CENTERS[3][0] + 135; // ~822
const BINARY_COL_X = LABEL_COL_X + 158; // ~980

// Curly Brace `}` & Two Rightmost Summary Cards:
// Positioned directly to the right of the 4 Binary Pills, centered vertically on the 4 rows!
const BRACE_START_X = BINARY_COL_X + 64; // ~1044
const BRACE_TOP_Y = BASE_ROW_Y - 10; // ~102
const BRACE_BOT_Y = BASE_ROW_Y + 3 * ROW_GAP_Y + 10; // ~236
const BRACE_MID_Y = (BRACE_TOP_Y + BRACE_BOT_Y) / 2; // ~169
const BRACE_TIP_X = BRACE_START_X + 22; // ~1066
const CARDS_LEFT_X = BRACE_TIP_X + 28; // ~1094
const CARD_WIDTH = 284;
const CARD_HEIGHT = 68;

// Top Card ("Binary Representation") sits directly aligned with the Curly Brace tip arrow!
// Bottom Card ("Total Bits") sits cleanly right below the Top Card!
const BINARY_CARD_Y = BRACE_MID_Y - CARD_HEIGHT / 2;
const TOTAL_BITS_CARD_Y = BINARY_CARD_Y + CARD_HEIGHT + 16;

/* ============================================================================
   5. STAGE 4 (STEP 5): CIDR NOTATION — NETWORK PREFIX + HOST IDENTIFIER
   Placed cleanly to the right of Stage 3 on the continuous isometric grid!
   ============================================================================ */
const CIDR_ISO_X0 = 1230;
const CIDR_ISO_Y0 = -910;
const CIDR_CUBOID_STEP = 62;

const CIDR_LEFT_CUBOIDS = Array.from({ length: 4 }, (_, idx) => ({
  idx,
  x: CIDR_ISO_X0 + idx * CIDR_CUBOID_STEP,
  y: CIDR_ISO_Y0,
  z: 0,
  w: CUBOID_W,
  d: CUBOID_D,
  h: CUBOID_H,
}));

// Screen-space upper-right edges of the 4 Left CIDR Cuboids (for tilted curly braces & arrows)
const CIDR_LEFT_EDGE_STARTS = CIDR_LEFT_CUBOIDS.map((c) =>
  project(c.x + 2, c.y, c.z + c.h),
);
const CIDR_LEFT_EDGE_ENDS = CIDR_LEFT_CUBOIDS.map((c) =>
  project(c.x + c.w - 2, c.y, c.z + c.h),
);
const CIDR_LEFT_EDGE_MIDS = CIDR_LEFT_CUBOIDS.map((c) =>
  project(c.x + c.w * 0.54, c.y, c.z + c.h),
);

const CIDR_IP_PILL_X = 1574;
const CIDR_IP_PILL_Y = 242;
const CIDR_IP_PILL_W = 186;
const CIDR_IP_PILL_H = 28;

const CIDR_MID_PILL_X = 2106;
const CIDR_MID_PILL_W = 150;
const CIDR_MID_PILL_H = 34;
const CIDR_NET_PILL_Y = 98;
const CIDR_HOST_PILL_Y = 215;

const CIDR_RIGHT_CONST_X0 = 1472;
const CIDR_RIGHT_CONST_Y0 = -1242;
const CIDR_RIGHT_VAR_X0 = 1612;
const CIDR_RIGHT_VAR_Y0 = -1108;

interface CidrProfile {
  ip: string;
  octets: readonly [number, number, number, number];
  suffix: string;
  suffixShort: string;
  netSubLabel: string;
  hostSubLabel: string;
  changesLabel: string;
  subnetMask: string;
  subnetMaskBin: string;
  binaryRep: string;
  hostBitsExp: string;
  totalIps: string;
  usableFormula: string;
  rangeText: string;
  rangeSub: string;
}

const CIDR_PROFILES: Record<CidrPrefixBits, CidrProfile> = {
  24: {
    ip: "192.168.1.0",
    octets: [192, 168, 1, 0],
    suffix: "/24",
    suffixShort: "24",
    netSubLabel: "24 Bits : (First 3 Octets)",
    hostSubLabel: "08 Bits : (Last Octet)",
    changesLabel: "Changes (0 - 255)",
    subnetMask: "255.255.255.0",
    subnetMaskBin: "11111111.11111111.11111111.00000000",
    binaryRep: "11000000.10101000.00000001.00000000",
    hostBitsExp: "8",
    totalIps: "256",
    usableFormula: "256 - 2 = 254",
    rangeText: "192.168.1.0 – 192.168.1.255",
    rangeSub: "(254 usable hosts)",
  },
  16: {
    ip: "172.16.0.0",
    octets: [172, 16, 0, 0],
    suffix: "/16",
    suffixShort: "16",
    netSubLabel: "16 Bits : (First 2 Octets)",
    hostSubLabel: "16 Bits : (Last 2 Octets)",
    changesLabel: "Changes (0 - 255)",
    subnetMask: "255.255.0.0",
    subnetMaskBin: "11111111.11111111.00000000.00000000",
    binaryRep: "10101100.00010000.00000000.00000000",
    hostBitsExp: "16",
    totalIps: "65,536",
    usableFormula: "65,536 - 2 = 65,534",
    rangeText: "172.16.0.0 – 172.16.255.255",
    rangeSub: "(65,534 usable hosts)",
  },
  8: {
    ip: "10.0.0.0",
    octets: [10, 0, 0, 0],
    suffix: "/08",
    suffixShort: "08",
    netSubLabel: "08 Bits : (First Octet)",
    hostSubLabel: "24 Bits : (Last 3 Octets)",
    changesLabel: "Changes (0 - 255)",
    subnetMask: "255.0.0.0",
    subnetMaskBin: "11111111.00000000.00000000.00000000",
    binaryRep: "00001010.00000000.00000000.00000000",
    hostBitsExp: "24",
    totalIps: "16,777,216",
    usableFormula: "16,777,216 - 2 = 16,777,214",
    rangeText: "10.0.0.0 – 10.255.255.255",
    rangeSub: "(16,777,214 usable hosts)",
  },
};

function computeRightCidrTargetPos(
  prefixBits: CidrPrefixBits,
): [number, number][] {
  const prefixOctets = prefixBits / 8;
  return Array.from({ length: 4 }, (_, idx) => {
    if (idx < prefixOctets) {
      return [
        CIDR_RIGHT_CONST_X0 + idx * CIDR_CUBOID_STEP,
        CIDR_RIGHT_CONST_Y0,
      ];
    }
    const varIdx = idx - prefixOctets;
    return [
      CIDR_RIGHT_VAR_X0 + varIdx * CIDR_CUBOID_STEP,
      CIDR_RIGHT_VAR_Y0,
    ];
  });
}

function buildTiltedCurlyBrace(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  depth = 10.5,
) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  const tx = dx / len;
  const ty = dy / len;
  // Outward normal pointing up-right away from the +30° cuboid edge
  const nx = ty;
  const ny = -tx;

  // Slight outward breathing offset from cuboid edge
  const oax = ax + nx * 4.5;
  const oay = ay + ny * 4.5;
  const obx = bx + nx * 4.5;
  const oby = by + ny * 4.5;

  const mx = (oax + obx) / 2;
  const my = (oay + oby) / 2;
  const seg = Math.min(13, len * 0.22);

  const s1x = oax + nx * depth + tx * seg;
  const s1y = oay + ny * depth + ty * seg;
  const m1x = mx + nx * depth - tx * seg;
  const m1y = my + ny * depth - ty * seg;

  const cuspX = mx + nx * (depth * 1.85);
  const cuspY = my + ny * (depth * 1.85);

  const s2x = obx + nx * depth - tx * seg;
  const s2y = oby + ny * depth - ty * seg;
  const m2x = mx + nx * depth + tx * seg;
  const m2y = my + ny * depth + ty * seg;

  const leftPath = `M ${oax.toFixed(1)} ${oay.toFixed(1)} Q ${(oax + nx * depth).toFixed(1)} ${(oay + ny * depth).toFixed(1)} ${s1x.toFixed(1)} ${s1y.toFixed(1)} L ${m1x.toFixed(1)} ${m1y.toFixed(1)} Q ${(mx + nx * depth).toFixed(1)} ${(my + ny * depth).toFixed(1)} ${cuspX.toFixed(1)} ${cuspY.toFixed(1)}`;
  const rightPath = `M ${obx.toFixed(1)} ${oby.toFixed(1)} Q ${(obx + nx * depth).toFixed(1)} ${(oby + ny * depth).toFixed(1)} ${s2x.toFixed(1)} ${s2y.toFixed(1)} L ${m2x.toFixed(1)} ${m2y.toFixed(1)} Q ${(mx + nx * depth).toFixed(1)} ${(my + ny * depth).toFixed(1)} ${cuspX.toFixed(1)} ${cuspY.toFixed(1)}`;

  return { leftPath, rightPath, cuspX, cuspY };
}

function buildVerticalElbowToRight(
  sx: number,
  sy: number,
  ex: number,
  ey: number,
): string {
  const dy = ey - sy;
  if (Math.abs(dy) < 5) {
    return `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  }
  if (dy > 0) {
    // Target is below origin (e.g., Host identifier in /16 or /08):
    // exit horizontally right first so the path clears the tilted curly brace completely!
    const midX = sx + (ex - sx) * 0.54;
    const r = Math.min(10, dy / 2, (midX - sx) * 0.45, (ex - midX) * 0.45);
    return `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${(midX - r).toFixed(1)} ${sy.toFixed(1)} Q ${midX.toFixed(1)} ${sy.toFixed(1)} ${midX.toFixed(1)} ${(sy + r).toFixed(1)} L ${midX.toFixed(1)} ${(ey - r).toFixed(1)} Q ${midX.toFixed(1)} ${ey.toFixed(1)} ${(midX + r).toFixed(1)} ${ey.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  }
  const r = Math.min(12, Math.abs(dy) * 0.72, Math.abs(ex - sx) * 0.35);
  return `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${sx.toFixed(1)} ${(ey + r).toFixed(1)} Q ${sx.toFixed(1)} ${ey.toFixed(1)} ${(sx + r).toFixed(1)} ${ey.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`;
}

// Exact 2D Screen-Space ViewBoxes for each of the 5 stages:
const STAGE_VIEWBOXES: Record<StoryStage, string> = {
  // Stage 0: Laptop only (-320 .. -45 in X, 40 .. 285 in Y)
  0: makeScreenViewBox(-330, -35, 35, 290, 2.25, 22),
  // Stage 1: Laptop + DNS Server (-330 .. +275 in X, 35 .. 295 in Y)
  1: makeScreenViewBox(-330, 285, 35, 295, 2.25, 24),
  // Stage 2: Laptop + DNS Server + 4 Octet Cuboids + Octet/Binary Pills (-330 .. +1050 in X)
  2: makeScreenViewBox(-330, BINARY_COL_X + 68, 30, 325, 2.25, 26),
  // Stage 3: Full Pipeline including Curly Brace + Binary Representation & Total Bits Cards (-330 .. +1390 in X)
  3: makeScreenViewBox(
    -330,
    CARDS_LEFT_X + CARD_WIDTH + 16,
    30,
    330,
    2.25,
    26,
  ),
  // Stage 4: Step 5 — CIDR (/24, /16, /08): reserves right side for stacked screen-pinned cards!
  4: makeScreenViewBox(
    CIDR_IP_PILL_X - 20,
    2905,
    42,
    385,
    2.25,
    18,
  ),
  // Stage 5: Step 6 — CIDR Prefix & 32-Bit Subnet Mask Explorer (/0–/32): reserves right side for screen-pinned inspector & slider!
  5: makeScreenViewBox(
    3224,
    4620,
    38,
    392,
    2.25,
    18,
  ),
};

/* ============================================================================
   6. STAGE 5 (STEP 6): CIDR PREFIX & 32-BIT SUBNET MASK EXPLORER (/0 – /32)
   Pure exact 32-bit unsigned IPv4 math + aligned 8-bit octet panels & cuboids.
   ============================================================================ */
const S5_COS_30 = Math.cos(Math.PI / 6);

function isoFromScreen(sx: number, sy: number): [number, number] {
  const diff = sx / S5_COS_30;
  const sum = sy * 2;
  return [(diff + sum) / 2, (sum - diff) / 2];
}

function intToIp(n: number): string {
  return [
    (n >>> 24) & 255,
    (n >>> 16) & 255,
    (n >>> 8) & 255,
    n & 255,
  ].join(".");
}

interface CidrExplorerInfo {
  prefix: number;
  maskOctets: [number, number, number, number];
  maskStr: string;
  maskBinDotted: string;
  netBits: number;
  hostBits: number;
  totalCount: number;
  totalStr: string;
  usableStr: string;
  formulaStr: string;
  exampleIp: string;
  netIp: string;
  bcastIp: string;
  usableRange: string;
  ruleSummary: string;
  octetSums: [string, string, string, string];
  note: string;
}

const BIT_WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1] as const;
const CIDR_EXPLORER_PRESETS = [0, 8, 16, 24, 25, 26, 27, 28, 29, 30, 31, 32] as const;

function computeCidrExplorerInfo(rawPrefix: number): CidrExplorerInfo {
  const prefix = Math.max(0, Math.min(32, Math.round(rawPrefix)));
  const hostBits = 32 - prefix;
  const maskInt = prefix === 0 ? 0 : (0xffffffff << hostBits) >>> 0;
  const maskOctets: [number, number, number, number] = [
    (maskInt >>> 24) & 255,
    (maskInt >>> 16) & 255,
    (maskInt >>> 8) & 255,
    maskInt & 255,
  ];
  const maskStr = maskOctets.join(".");
  const maskBinDotted = maskOctets.map(to8BitBinary).join(".");
  const totalCount = Math.pow(2, hostBits);
  const totalStr = totalCount.toLocaleString("en-US");

  let usableStr: string;
  let formulaStr: string;
  let ruleSummary: string;
  if (prefix === 0) {
    usableStr = "Default Route";
    formulaStr = "0.0.0.0/0 (All IPv4)";
    ruleSummary = "Catch-all Default Route";
  } else if (prefix === 32) {
    usableStr = "1 (Host Route)";
    formulaStr = "2⁰ = 1 exact IP";
    ruleSummary = "Single IPv4 Host (/32)";
  } else if (prefix === 31) {
    usableStr = "2 (RFC 3021 P2P)";
    formulaStr = "2¹ = 2 P2P IPs";
    ruleSummary = "RFC 3021 Point-to-Point";
  } else {
    usableStr = (totalCount - 2).toLocaleString("en-US");
    formulaStr = `${totalStr} − 2 = ${usableStr}`;
    ruleSummary = `2^${hostBits} − 2 = ${usableStr} hosts`;
  }

  let baseInt: number;
  if (prefix === 0) {
    baseInt = 0; // 0.0.0.0
  } else if (prefix <= 15) {
    baseInt = (10 << 24) >>> 0; // 10.0.0.0
  } else if (prefix <= 23) {
    baseInt = ((172 << 24) | (16 << 16)) >>> 0; // 172.16.0.0
  } else if (prefix <= 31) {
    baseInt = ((192 << 24) | (168 << 16) | (1 << 8)) >>> 0; // 192.168.1.0
  } else {
    baseInt = ((192 << 24) | (168 << 16) | (1 << 8) | 10) >>> 0; // 192.168.1.10
  }

  const netInt = (baseInt & maskInt) >>> 0;
  const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;
  const exampleIp = intToIp(baseInt);
  const netIp = intToIp(netInt);
  const bcastIp = intToIp(bcastInt);

  let usableRange: string;
  if (prefix === 0) {
    usableRange = "0.0.0.0 – 255.255.255.255";
  } else if (prefix === 32) {
    usableRange = `${exampleIp} only`;
  } else if (prefix === 31) {
    usableRange = `${netIp} & ${bcastIp}`;
  } else {
    usableRange = `${intToIp((netInt + 1) >>> 0)} – ${intToIp((bcastInt - 1) >>> 0)}`;
  }

  const octetSums = [0, 1, 2, 3].map((oIdx) => {
    const ones = Math.max(0, Math.min(8, prefix - oIdx * 8));
    if (ones === 8) return "All 8 bits = 255";
    if (ones === 0) return "0 bits = 0";
    const terms = BIT_WEIGHTS.slice(0, ones);
    return `${terms.join("+")} = ${maskOctets[oIdx]}`;
  }) as [string, string, string, string];

  const splitOctetIdx = prefix > 0 && prefix < 32 && prefix % 8 !== 0 ? Math.floor(prefix / 8) : -1;
  const blockSize = splitOctetIdx >= 0 ? 256 - maskOctets[splitOctetIdx]! : null;

  let note: string;
  if (prefix === 0) {
    note = "0.0.0.0/0 matches all IPv4 addresses (ISP default gateway route).";
  } else if (prefix === 8) {
    note = "1st octet fixed — huge Class A / enterprise private block (10.0.0.0/8).";
  } else if (prefix === 16) {
    note = "First 2 octets fixed — typical Cloud VPC address block (65,534 hosts).";
  } else if (prefix === 24) {
    note = "First 3 octets fixed — standard home, office LAN & cloud tier subnet.";
  } else if (prefix === 30) {
    note = "Block size 4 — classic 2-usable-host WAN router-to-router link.";
  } else if (prefix === 31) {
    note = "RFC 3021 P2P link — both addresses (.0 & .1) usable without broadcast.";
  } else if (prefix === 32) {
    note = "All 32 bits fixed — identifies a single host interface route.";
  } else if (blockSize !== null) {
    note = `Octet ${splitOctetIdx + 1} block size: 256 − ${maskOctets[splitOctetIdx]} = ${blockSize} addresses per subnet.`;
  } else {
    note = `${prefix} Network bits fixed; ${hostBits} Host bits available per subnet.`;
  }

  return {
    prefix,
    maskOctets,
    maskStr,
    maskBinDotted,
    netBits: prefix,
    hostBits,
    totalCount,
    totalStr,
    usableStr,
    formulaStr,
    exampleIp,
    netIp,
    bcastIp,
    usableRange,
    ruleSummary,
    octetSums,
    note,
  };
}

const S5_PANEL_START_X = 3244;
const S5_PANEL_Y = 66;
const S5_PANEL_W = 222;
const S5_PANEL_H = 92;
const S5_PANEL_STEP = 240;
const S5_CUBOID_W = 58;
const S5_CUBOID_D = 58;
const S5_CUBOID_H = 15;
const S5_CUBOID_SCREEN_Y = 250;

const S5_CUBOID_LAYOUT = [0, 1, 2, 3].map((octIdx) => {
  const panelX = S5_PANEL_START_X + octIdx * S5_PANEL_STEP;
  const panelCx = panelX + S5_PANEL_W / 2;
  const [isoCx, isoCy] = isoFromScreen(panelCx, S5_CUBOID_SCREEN_Y);
  return {
    octIdx,
    panelX,
    panelCx,
    boxX: isoCx - S5_CUBOID_W / 2,
    boxY: isoCy - S5_CUBOID_D / 2,
  };
});

function computeS5BoundaryX(prefix: number): number {
  const clamped = Math.max(0, Math.min(32, prefix));
  if (clamped === 0) return S5_PANEL_START_X + 6;
  if (clamped === 32) return S5_PANEL_START_X + 3 * S5_PANEL_STEP + S5_PANEL_W - 6;
  const octIdx = Math.floor(clamped / 8);
  const bitInOct = clamped % 8;
  if (bitInOct === 0) {
    // Clean midpoint in the gap between octet octIdx - 1 and octIdx
    return S5_PANEL_START_X + (octIdx - 1) * S5_PANEL_STEP + S5_PANEL_W + 9;
  }
  const panelX = S5_PANEL_START_X + octIdx * S5_PANEL_STEP;
  return panelX + 9 + bitInOct * 26 - 1.5;
}

function parseViewBox(vb: string): [number, number, number, number] {
  const nums = vb.split(/\s+/).map(Number);
  return [nums[0] || 0, nums[1] || 0, nums[2] || 800, nums[3] || 400];
}

function RackHoles() {
  return (
    <>
      {Array.from({ length: 14 }, (_, k) => (
        <circle
          key={k}
          className="ik-fill"
          cx={POST / 2}
          cy={3.5 + k * 4.5}
          r={0.65}
        />
      ))}
    </>
  );
}

interface DnsResolverDiagramProps {
  stage: StoryStage;
  targetIndex?: number;
  onCycleChange?: (cycle: PacketCycle) => void;
  onOctetRevealChange?: (count: number) => void;
}

export default function DnsResolverDiagram({
  stage,
  targetIndex = 0,
  onCycleChange,
  onOctetRevealChange,
}: DnsResolverDiagramProps) {
  const target = DNS_TARGETS[targetIndex] ?? DNS_TARGETS[0];

  // Interactive SVG camera: smooth stage transitions + mouse/touch drag-to-pan + wheel/button zoom
  const camera = useInteractiveSvgCamera(STAGE_VIEWBOXES[stage], {
    transitionDurationMs: 880,
  });

  const [serverLanded, setServerLanded] = useState(stage >= 1);
  const [connectionActive, setConnectionActive] = useState(stage >= 1);

  const [revealedOctets, setRevealedOctets] = useState<number>(
    stage >= 2 ? 4 : 0,
  );
  const [bridgeVisible, setBridgeVisible] = useState(stage >= 2);

  const [braceVisible, setBraceVisible] = useState(stage >= 3);
  const [binaryCardVisible, setBinaryCardVisible] = useState(stage >= 3);
  const [totalBitsCardVisible, setTotalBitsCardVisible] = useState(stage >= 3);

  // Stage 4 (Step 5: CIDR) Interactive & Choreography States
  const [cidrPrefixBits, setCidrPrefixBits] = useState<CidrPrefixBits>(24);
  const [cidrRightPos, setCidrRightPos] = useState<[number, number][]>(() =>
    computeRightCidrTargetPos(24),
  );
  const cidrRightPosRef = useRef<[number, number][]>(
    computeRightCidrTargetPos(24),
  );
  const [cidrArrowsReady, setCidrArrowsReady] = useState(false);
  const [cidrRightReady, setCidrRightReady] = useState(false);
  const [cidrSummaryReady, setCidrSummaryReady] = useState(false);
  const [cidrHostOverride, setCidrHostOverride] = useState<number | null>(null);
  const [cidrHostRingKey, setCidrHostRingKey] = useState(0);
  const [cidrConstLockPulse, setCidrConstLockPulse] = useState(false);

  // Stage 5 (Step 6: CIDR Prefix & 32-Bit Subnet Mask Explorer /0–/32)
  const [explorerPrefix, setExplorerPrefix] = useState<number>(24);
  const [explorerReady, setExplorerReady] = useState<boolean>(stage === 5);

  const [dotT, setDotT] = useState(0);
  const [cycle, setCycle] = useState<PacketCycle>("request");
  const [pulseKey, setPulseKey] = useState(0);
  const [selectedOctet, setSelectedOctet] = useState<number | null>(null);
  const [converterCollapsed, setConverterCollapsed] = useState(false);

  // Interactive IPv4 <-> Binary Converter Widget State
  const [converterInput, setConverterInput] = useState<string>(target.ip);
  const [converterOutput, setConverterOutput] = useState<string>(
    `= ${target.octets.map(to8BitBinary).join(".")}`,
  );
  const [converterIsInvalid, setConverterIsInvalid] = useState<boolean>(false);
  const [copiedFlag, setCopiedFlag] = useState<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);

  const cycleRef = useRef<PacketCycle>("request");
  const onCycleChangeRef = useRef(onCycleChange);
  onCycleChangeRef.current = onCycleChange;
  const onOctetRevealRef = useRef(onOctetRevealChange);
  onOctetRevealRef.current = onOctetRevealChange;

  const clip = useId().replace(/:/g, "");

  // Sync default converter IP when the top domain selector changes
  useEffect(() => {
    setConverterInput(target.ip);
    setConverterOutput(`= ${target.octets.map(to8BitBinary).join(".")}`);
    setConverterIsInvalid(false);
  }, [targetIndex, target.ip, target.octets]);

  // Smooth 3D isometric glide when toggling /24, /16, /08 in Stage 4
  useEffect(() => {
    const from = cidrRightPosRef.current;
    const to = computeRightCidrTargetPos(cidrPrefixBits);
    const maxDelta = Math.max(
      ...to.map((pt, i) =>
        Math.hypot(pt[0] - (from[i]?.[0] ?? pt[0]), pt[1] - (from[i]?.[1] ?? pt[1])),
      ),
    );
    if (maxDelta < 0.5) {
      cidrRightPosRef.current = to;
      setCidrRightPos(to);
      return;
    }

    const dur = 580;
    const t0 = performance.now();
    let raf = 0;
    const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = easeOutCubic(p);
      const next: [number, number][] = to.map((pt, i) => {
        const fx = from[i]?.[0] ?? pt[0];
        const fy = from[i]?.[1] ?? pt[1];
        return [fx + (pt[0] - fx) * e, fy + (pt[1] - fy) * e];
      });
      cidrRightPosRef.current = next;
      setCidrRightPos(next);
      if (p < 1) {
        raf = window.requestAnimationFrame(step);
      }
    };

    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [cidrPrefixBits]);

  // 2. Stage-by-Stage Choreography Timers & Sound Effects
  useEffect(() => {
    const timers: number[] = [];

    if (stage !== 4) {
      setCidrArrowsReady(false);
      setCidrRightReady(false);
      setCidrSummaryReady(false);
      setCidrHostOverride(null);
    }

    if (stage !== 5) {
      setExplorerReady(false);
    }

    if (stage === 0) {
      setServerLanded(false);
      setConnectionActive(false);
      setBridgeVisible(false);
      setRevealedOctets(0);
      setBraceVisible(false);
      setBinaryCardVisible(false);
      setTotalBitsCardVisible(false);
      onOctetRevealRef.current?.(0);
    } else if (stage === 1) {
      setBridgeVisible(false);
      setRevealedOctets(0);
      setBraceVisible(false);
      setBinaryCardVisible(false);
      setTotalBitsCardVisible(false);
      onOctetRevealRef.current?.(0);
      setServerLanded(false);
      setConnectionActive(false);

      playSound("whoosh");

      const tLand = window.setTimeout(() => {
        setServerLanded(true);
        playSound("boot");
      }, 650);

      const tConn = window.setTimeout(() => {
        setConnectionActive(true);
        playSound("process");
      }, 920);

      timers.push(tLand, tConn);
    } else if (stage === 2) {
      setServerLanded(true);
      setConnectionActive(true);
      setBridgeVisible(false);
      setRevealedOctets(0);
      setBraceVisible(false);
      setBinaryCardVisible(false);
      setTotalBitsCardVisible(false);
      onOctetRevealRef.current?.(0);

      playSound("whoosh");

      const tBridge = window.setTimeout(() => {
        setBridgeVisible(true);
        playSound("notify");
      }, 480);
      timers.push(tBridge);

      [0, 1, 2, 3].forEach((idx) => {
        const tOctet = window.setTimeout(() => {
          setRevealedOctets(idx + 1);
          onOctetRevealRef.current?.(idx + 1);
          playSound(idx === 3 ? "complete" : "press");
        }, 950 + idx * 620);
        timers.push(tOctet);
      });
    } else if (stage === 3) {
      setServerLanded(true);
      setConnectionActive(true);
      setBridgeVisible(true);
      setRevealedOctets(4);
      onOctetRevealRef.current?.(4);

      setBraceVisible(false);
      setBinaryCardVisible(false);
      setTotalBitsCardVisible(false);

      playSound("whoosh");

      const tBrace = window.setTimeout(() => {
        setBraceVisible(true);
        playSound("process");
      }, 420);

      const tBinCard = window.setTimeout(() => {
        setBinaryCardVisible(true);
        playSound("notify");
      }, 920);

      const tTotalCard = window.setTimeout(() => {
        setTotalBitsCardVisible(true);
        playSound("complete");
      }, 1480);

      timers.push(tBrace, tBinCard, tTotalCard);
    } else if (stage === 4) {
      // Keep earlier left-side stages intact while choreographing the CIDR scene once!
      setServerLanded(true);
      setConnectionActive(true);
      setBridgeVisible(true);
      setRevealedOctets(4);
      setBraceVisible(true);
      setBinaryCardVisible(true);
      setTotalBitsCardVisible(true);
      onOctetRevealRef.current?.(4);

      setCidrPrefixBits(24);
      setCidrArrowsReady(false);
      setCidrRightReady(false);
      setCidrSummaryReady(false);
      setCidrHostOverride(null);

      playSound("whoosh");

      // Phase 1 (760ms): Curly brace + elbow arrows draw into Network prefix & Host identifier
      const tArrows = window.setTimeout(() => {
        setCidrArrowsReady(true);
        playSound("process");
      }, 760);

      // Phase 2 (1260ms): Right-side Constant / Fix & Changes (0 - 255) cuboids drop in
      const tRight = window.setTimeout(() => {
        setCidrRightReady(true);
        setCidrHostOverride(1);
        playSound("boot");
      }, 1260);

      // Brief one-time host ID sample tick (1 -> 42 -> 128 -> 0) showing why it "Changes (0 - 255)"!
      const tTick1 = window.setTimeout(() => setCidrHostOverride(42), 1560);
      const tTick2 = window.setTimeout(() => setCidrHostOverride(128), 1720);
      const tTick3 = window.setTimeout(() => {
        setCidrHostOverride(null);
        setCidrHostRingKey((k) => k + 1);
        playSound("notify");
      }, 1880);

      // Phase 3 (1550ms): Screen-pinned bottom-right CIDR card slides in
      const tSummary = window.setTimeout(() => {
        setCidrSummaryReady(true);
        playSound("complete");
      }, 1550);

      timers.push(tArrows, tRight, tTick1, tTick2, tTick3, tSummary);
    } else if (stage === 5) {
      // Stage 5 (Step 6): Keep earlier left stages intact while revealing the /0–/32 Subnet Mask Explorer
      setServerLanded(true);
      setConnectionActive(true);
      setBridgeVisible(true);
      setRevealedOctets(4);
      setBraceVisible(true);
      setBinaryCardVisible(true);
      setTotalBitsCardVisible(true);
      onOctetRevealRef.current?.(4);

      setExplorerPrefix(24);
      setExplorerReady(false);
      playSound("whoosh");

      const tExplorer = window.setTimeout(() => {
        setExplorerReady(true);
        playSound("complete");
      }, 420);
      timers.push(tExplorer);
    }

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [stage, targetIndex]);

  // 3. Continuous Red Request -> Green Response Loop
  useEffect(() => {
    if (!connectionActive) {
      setDotT(0);
      setCycle("request");
      return;
    }

    let rafId = 0;
    const OUT_MS = 1300;
    const HOLD_SERVER_MS = 360;
    const BACK_MS = 1300;
    const HOLD_LAPTOP_MS = 400;
    const TOTAL_MS = OUT_MS + HOLD_SERVER_MS + BACK_MS + HOLD_LAPTOP_MS;

    const startTime = performance.now();

    const easeInOutCubic = (x: number) =>
      x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

    const updateCycle = (next: PacketCycle) => {
      if (cycleRef.current !== next) {
        cycleRef.current = next;
        setCycle(next);
        setPulseKey((k) => k + 1);
        onCycleChangeRef.current?.(next);
      }
    };

    const tick = (now: number) => {
      const elapsed = (now - startTime) % TOTAL_MS;

      if (elapsed < OUT_MS) {
        setDotT(easeInOutCubic(elapsed / OUT_MS));
        updateCycle("request");
      } else if (elapsed < OUT_MS + HOLD_SERVER_MS) {
        setDotT(1);
        updateCycle("processing");
      } else if (elapsed < OUT_MS + HOLD_SERVER_MS + BACK_MS) {
        const p = (elapsed - OUT_MS - HOLD_SERVER_MS) / BACK_MS;
        setDotT(1 - easeInOutCubic(p));
        updateCycle("response");
      } else {
        setDotT(0);
        updateCycle("response");
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [connectionActive, targetIndex]);

  const demo = useDemoTap(() => {}, { delay: 1400 });

  const handleManualPing = () => {
    demo.dismiss();
    playSound(cycle === "response" ? "success" : "process");
  };

  const handleOctetClick = (idx: number) => {
    demo.dismiss();
    setSelectedOctet((prev) => (prev === idx ? null : idx));
    playSound("toggle");
  };

  const handleConverterInputChange = (val: string) => {
    setConverterInput(val);
  };

  const handleConvertToBinary = () => {
    const res = convertToBinaryValue(converterInput);
    setConverterOutput(res.display);
    setConverterIsInvalid(!res.ok);
    playSound(res.ok ? "complete" : "toggle");
  };

  const handleConvertToIp = () => {
    const res = convertToIpValue(converterInput);
    setConverterOutput(res.display);
    setConverterIsInvalid(!res.ok);
    playSound(res.ok ? "complete" : "toggle");
  };

  const handleCopyConverter = async () => {
    const textToCopy = converterOutput
      ? converterOutput.replace(/^=\s*/, "").trim()
      : converterInput.trim();
    if (!textToCopy) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedFlag(true);
      playSound("notify");
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedFlag(false);
        copyTimerRef.current = null;
      }, 500);
    } catch {
      setCopiedFlag(false);
    }
  };

  const aiming = demo.phase === "aim" || demo.phase === "press";
  const isRedRequest = cycle === "request";
  const isServerProcessing = cycle === "processing";
  const isGreenResponse = cycle === "response";

  const activeColor = !connectionActive
    ? "#6366f1"
    : isRedRequest
      ? "#ef4444"
      : isServerProcessing
        ? "#f59e0b"
        : "#10b981";
  const activeGlow = isRedRequest
    ? "rgba(239, 68, 68, 0.35)"
    : isServerProcessing
      ? "rgba(245, 158, 11, 0.35)"
      : "rgba(16, 185, 129, 0.35)";

  // Screen coordinates for Laptop <-> DNS Server line
  const [p1x, p1y] = project(...LINK_LAPTOP_PT);
  const [p2x, p2y] = project(...LINK_DNS_PT);
  const dx = p2x - p1x;
  const dy = p2y - p1y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;

  const lineStartX = p1x + ux * 10;
  const lineStartY = p1y + uy * 10;
  const lineEndX = p2x - ux * 10;
  const lineEndY = p2y - uy * 10;

  const dotX = lineStartX + (lineEndX - lineStartX) * dotT;
  const dotY = lineStartY + (lineEndY - lineStartY) * dotT;

  const refGreenX = lineStartX + (lineEndX - lineStartX) * 0.32;
  const refGreenY = lineStartY + (lineEndY - lineStartY) * 0.32;
  const refRedX = lineStartX + (lineEndX - lineStartX) * 0.68;
  const refRedY = lineStartY + (lineEndY - lineStartY) * 0.68;

  // Callout pill positions around Laptop and DNS Server
  const [urlPillX, urlPillY] = project(
    L_LID.x + L_LID.w / 2,
    L_LID.y,
    L_LID.z + L_LID.h + 24,
  );
  const [youPillX, youPillY] = project(
    L_BASE.x + L_BASE.w / 2,
    L_BASE.y + L_BASE.d + 28,
    0,
  );
  const [topIpPillX, topIpPillY] = project(
    R_CAP.x + R_CAP.w / 2,
    R_CAP.y + R_CAP.d / 2,
    R_CAP.z + R_CAP.h + 24,
  );
  const [wherePillX, wherePillY] = project(
    R_BASE.x + R_BASE.w / 2 + 12,
    R_BASE.y + R_BASE.d + 28,
    0,
  );

  const [serverShadowX, serverShadowY] = project(
    R_BASE.x + R_BASE.w / 2,
    R_BASE.y + R_BASE.d / 2,
    0,
  );

  // Bridge Pill: [ IP = 192.128.168.43 ] ---> 4 Octet Cuboids
  const [dnsRightX] = project(
    R_BASE.x + R_BASE.w,
    R_BASE.y + R_BASE.d / 2,
    18,
  );
  const [firstCuboidLeftX, firstCuboidLeftY] = CUBOID_BOTTOM_LEFT[0];

  const bridgePillX = (dnsRightX + firstCuboidLeftX) / 2 - 12;
  const bridgePillY = firstCuboidLeftY + 12;

  const fullBinaryDotted = target.octets.map(to8BitBinary).join(".");

  // Stage 4 (Step 5: CIDR) Derived Geometry & Interactive Handlers
  const cidrProfile = CIDR_PROFILES[cidrPrefixBits];
  const cidrPrefixOctets = cidrPrefixBits / 8; // 3 for /24, 2 for /16, 1 for /08

  const handleSelectCidrPrefix = (bits: CidrPrefixBits) => {
    demo.dismiss();
    if (bits === cidrPrefixBits) return;
    setCidrPrefixBits(bits);
    setCidrHostOverride(null);
    playSound("toggle");
  };

  const handleRightCidrCuboidClick = (idx: number) => {
    demo.dismiss();
    if (idx < cidrPrefixOctets) {
      setCidrConstLockPulse(true);
      playSound("press");
      window.setTimeout(() => setCidrConstLockPulse(false), 450);
    } else {
      const baseHost = cidrProfile.octets[3];
      const samples = [baseHost, 1, 43, 128, 254, 255];
      const cur = cidrHostOverride ?? baseHost;
      const nextIdx = (samples.indexOf(cur) + 1) % samples.length;
      const nextVal = samples[nextIdx] ?? baseHost;
      setCidrHostOverride(nextVal === baseHost ? null : nextVal);
      setCidrHostRingKey((k) => k + 1);
      playSound("notify");
    }
  };

  // Compute Network Prefix Brace / Arrow (indices 0 .. cidrPrefixOctets - 1)
  const netBraceInfo =
    cidrPrefixOctets >= 2
      ? buildTiltedCurlyBrace(
          CIDR_LEFT_EDGE_STARTS[0]![0],
          CIDR_LEFT_EDGE_STARTS[0]![1],
          CIDR_LEFT_EDGE_ENDS[cidrPrefixOctets - 1]![0],
          CIDR_LEFT_EDGE_ENDS[cidrPrefixOctets - 1]![1],
          10.5,
        )
      : null;
  const netOriginX = netBraceInfo
    ? netBraceInfo.cuspX
    : CIDR_LEFT_EDGE_MIDS[0]![0] + 4;
  const netOriginY = netBraceInfo
    ? netBraceInfo.cuspY
    : CIDR_LEFT_EDGE_MIDS[0]![1] - 6.5;
  const netArrowTargetX = CIDR_MID_PILL_X - 6;
  const netArrowTargetY = CIDR_NET_PILL_Y + CIDR_MID_PILL_H / 2;
  const netElbowPath = buildVerticalElbowToRight(
    netOriginX,
    netOriginY,
    netArrowTargetX,
    netArrowTargetY,
  );

  // Compute Host Identifier Brace / Arrow (indices cidrPrefixOctets .. 3)
  const hostOctetCount = 4 - cidrPrefixOctets;
  const hostBraceInfo =
    hostOctetCount >= 2
      ? buildTiltedCurlyBrace(
          CIDR_LEFT_EDGE_STARTS[cidrPrefixOctets]![0],
          CIDR_LEFT_EDGE_STARTS[cidrPrefixOctets]![1],
          CIDR_LEFT_EDGE_ENDS[3]![0],
          CIDR_LEFT_EDGE_ENDS[3]![1],
          10.5,
        )
      : null;
  const hostOriginX = hostBraceInfo
    ? hostBraceInfo.cuspX
    : CIDR_LEFT_EDGE_MIDS[3]![0] + 4;
  const hostOriginY = hostBraceInfo
    ? hostBraceInfo.cuspY
    : CIDR_LEFT_EDGE_MIDS[3]![1] - 6.5;
  const hostArrowTargetX = CIDR_MID_PILL_X - 6;
  const hostArrowTargetY = CIDR_HOST_PILL_Y + CIDR_MID_PILL_H / 2;
  const hostElbowPath = buildVerticalElbowToRight(
    hostOriginX,
    hostOriginY,
    hostArrowTargetX,
    hostArrowTargetY,
  );

  // Compute Tilted +30° Label Anchors along the Right Constant & Variable Cuboid Groups
  const [constFirstStart] = [
    project(
      cidrRightPos[0]![0],
      cidrRightPos[0]![1],
      CUBOID_H,
    ),
  ];
  const [constLastEnd] = [
    project(
      cidrRightPos[cidrPrefixOctets - 1]![0] + CUBOID_W,
      cidrRightPos[cidrPrefixOctets - 1]![1],
      CUBOID_H,
    ),
  ];
  const constLabelX = (constFirstStart[0] + constLastEnd[0]) / 2 + 7.5;
  const constLabelY = (constFirstStart[1] + constLastEnd[1]) / 2 - 13;

  const [varFirstStart] = [
    project(
      cidrRightPos[cidrPrefixOctets]![0],
      cidrRightPos[cidrPrefixOctets]![1],
      CUBOID_H,
    ),
  ];
  const [varLastEnd] = [
    project(
      cidrRightPos[3]![0] + CUBOID_W,
      cidrRightPos[3]![1],
      CUBOID_H,
    ),
  ];
  const varLabelX = (varFirstStart[0] + varLastEnd[0]) / 2 + 8.5;
  const varLabelY = (varFirstStart[1] + varLastEnd[1]) / 2 - 14;
  const [lastHostShadowX, lastHostShadowY] = project(
    cidrRightPos[3]![0] + CUBOID_W / 2,
    cidrRightPos[3]![1] + CUBOID_D / 2,
    0,
  );

  // Stage 5 (Step 6: /0–/32 Prefix & Subnet Mask Explorer) Computed Values
  const s5Info = computeCidrExplorerInfo(explorerPrefix);
  const s5BoundaryX = computeS5BoundaryX(explorerPrefix);
  const handleSelectExplorerPrefix = (next: number) => {
    demo.dismiss();
    const clamped = Math.max(0, Math.min(32, Math.round(next)));
    if (clamped === explorerPrefix) return;
    setExplorerPrefix(clamped);
    playSound("toggle");
  };

  return (
    <div
      ref={camera.containerRef}
      {...camera.handlers}
      className={`dns-diagram-root relative w-full h-full ${
        camera.isDragging ? "is-dragging" : ""
      }`}
    >
    <Plate
      {...demo.plate}
      fig={`Step ${stage + 1} of 6`}
      name={
        stage === 0
          ? "1. Client Laptop Endpoint"
          : stage === 1
            ? "2. DNS Resolver Server & Packet Loop"
            : stage === 2
              ? "3. Four IPv4 Octet Cuboids & Binary"
              : stage === 3
                ? "4. Complete 32-Bit Binary Representation & Total Bits"
                : stage === 4
                  ? "5. CIDR Notation — Network Prefix + Host Identifier"
                  : "6. CIDR Prefixes (/0–/32) & 32-Bit Subnet Mask Explorer"
      }
      viewBox={camera.viewBox}
      className="fig-dns-scene fig-security-key fig-firewall-rack"
      data-unlocked={isGreenResponse}
      data-blocked={isGreenResponse}
      label={`Step ${stage + 1} of 6: Interactive isometric DNS resolution, IPv4 octet cuboids, 32-bit binary representation, and CIDR explorer (${stage === 5 ? `${s5Info.exampleIp}/${s5Info.prefix}` : stage === 4 ? `${cidrProfile.ip}${cidrProfile.suffix}` : `${target.domain} · ${target.ip}`}).`}
    >
      <IsoGridBackground viewBox={camera.viewBox} />
      <g ref={demo.ref}>
        {/* =================================================================
            PART 1: DNS RESOLVER SERVER RACK (Appears in Stage 1+)
           ================================================================= */}
        {stage >= 1 && (
          <g key="dns-server-mount">
            <ellipse
              cx={serverShadowX}
              cy={serverShadowY + 12}
              rx={88}
              ry={44}
              fill="none"
              stroke="#d97706"
              strokeWidth={3}
              style={{
                transformBox: "fill-box",
                transformOrigin: "center",
                animation: "landing-shadow-ring 950ms ease-out both",
              }}
            />

            <g className="dns-rack-station animate-server-descend">
              <Box
                {...R_BASE}
                r={10}
                top={[
                  [8, 8],
                  [R_BASE.w - 8, 8],
                  [8, R_BASE.d - 8],
                  [R_BASE.w - 8, R_BASE.d - 8],
                ].map(([cx, cy]) => (
                  <circle
                    key={`rb-${cx}-${cy}`}
                    className="ik-fill"
                    cx={cx}
                    cy={cy}
                    r={1.7}
                  />
                ))}
              />
              <Box
                {...R_PLINTH}
                r={3}
                front={<path className="ik-detail" d={`M4 3h${R_RACK.w - 8}`} />}
              />
              <Box {...R_LEFT} r={1.5} front={<RackHoles />} />
              <Box
                {...R_LOWER}
                r={1.5}
                front={
                  <>
                    <circle
                      cx={8}
                      cy={R_LOWER.h / 2}
                      r={2.2}
                      fill={isGreenResponse ? "#10b981" : "#ef4444"}
                    />
                    <circle cx={15} cy={R_LOWER.h / 2} r={1.4} fill="#f59e0b" />
                    {Array.from({ length: 15 }, (_, k) => (
                      <path
                        key={k}
                        className="ik-detail"
                        d={`M${28 + k * 5.6} 3v${R_LOWER.h - 6}`}
                      />
                    ))}
                  </>
                }
              />
              <Box
                {...R_FIREWALL}
                r={2}
                className="dns-gold-unit"
                front={
                  <>
                    <defs>
                      <clipPath id={`${clip}-lcd`}>
                        <rect
                          x={R_LCD.x}
                          y={R_LCD.y}
                          width={R_LCD.w}
                          height={R_LCD.h}
                          rx={2.2}
                        />
                      </clipPath>
                    </defs>
                    <path
                      className="ik-detail"
                      d={`M2.5 6v${R_FIREWALL.h - 12}M${R_FIREWALL.w - 2.5} 6v${R_FIREWALL.h - 12}`}
                    />
                    <rect
                      x={R_LCD.x}
                      y={R_LCD.y}
                      width={R_LCD.w}
                      height={R_LCD.h}
                      rx={2.2}
                      fill="#18181b"
                      stroke="#27272a"
                      strokeWidth={1}
                    />
                    <g clipPath={`url(#${clip}-lcd)`}>
                      <text
                        x={R_LCD.x + 4}
                        y={R_LCD.y + 6.5}
                        fontSize={4.6}
                        fontWeight={700}
                        fill="#a1a1aa"
                        fontFamily="'DM Mono', monospace"
                      >
                        {isRedRequest
                          ? "DNS QUERY"
                          : isServerProcessing
                            ? "RESOLVING"
                            : "IP RESOLVED"}
                      </text>
                      <text
                        x={R_LCD.x + 4}
                        y={R_LCD.y + 14.8}
                        fontSize={5.5}
                        fontWeight={700}
                        fill={
                          isRedRequest
                            ? "#f87171"
                            : isServerProcessing
                              ? "#fbbf24"
                              : "#34d399"
                        }
                        fontFamily="'DM Mono', monospace"
                      >
                        {target.ip}
                      </text>
                    </g>
                    <circle
                      cx={75}
                      cy={10}
                      r={2.5}
                      fill={activeColor}
                      stroke="#1e1b18"
                      strokeWidth={0.8}
                    />
                    <text
                      x={80.5}
                      y={11.8}
                      fill="#1e1b18"
                      fontSize={6.2}
                      fontWeight={800}
                      fontFamily="'Space Grotesk', sans-serif"
                      letterSpacing="0.06em"
                    >
                      DNS SERVER
                    </text>
                    {Array.from({ length: 11 }, (_, k) => (
                      <path
                        key={k}
                        className="ik-detail"
                        d={`M${74 + k * 3.5} 16v6`}
                      />
                    ))}
                    {R_PORTS.map((port) => {
                      const lampColor = port.activePort
                        ? activeColor
                        : "#a8a093";
                      return (
                        <g key={port.k}>
                          <circle
                            cx={port.x + R_SOCKET.w / 2}
                            cy={28.5}
                            r={1.8}
                            fill={lampColor}
                            stroke="#1e1b18"
                            strokeWidth={0.5}
                          />
                          <rect
                            className="ik-well"
                            x={port.x}
                            y={R_SOCKET.y}
                            width={R_SOCKET.w}
                            height={R_SOCKET.h}
                            rx={0.9}
                          />
                          <path
                            className="ik-detail"
                            d={`M${port.x + 3} ${R_SOCKET.y + R_SOCKET.h}v-1.8h3.2v1.8`}
                          />
                          {port.activePort ? (
                            <path
                              className="ik-detail"
                              d={`M${port.x + R_SOCKET.w / 2} ${R_SOCKET.y + R_SOCKET.h + 1.6}l1.8 3h-3.6z`}
                            />
                          ) : null}
                        </g>
                      );
                    })}
                  </>
                }
              />
              <Box
                {...R_RIGHT}
                r={1.5}
                front={<RackHoles />}
                side={
                  <>
                    {Array.from({ length: 9 }, (_, k) => (
                      <path
                        key={k}
                        className="ik-detail"
                        d={`M7 ${9 + k * 4.5}h${R_RACK.d - 14}`}
                      />
                    ))}
                    <rect
                      className="ik-well"
                      x={7}
                      y={R_RIGHT.h - 11}
                      width={9}
                      height={5.5}
                      rx={1}
                    />
                  </>
                }
              />
              <Box
                {...R_CAP}
                r={3.5}
                className="dns-gold-unit"
                top={
                  <>
                    <rect
                      className="ik-detail"
                      x={7}
                      y={5}
                      width={R_RACK.w - 14}
                      height={R_RACK.d - 10}
                      rx={3}
                    />
                    {Array.from({ length: 4 }, (_, k) => (
                      <path
                        key={`lv-${k}`}
                        className="ik-detail"
                        d={`M15 ${11 + k * 6.5}h26`}
                      />
                    ))}
                    <g
                      transform={`translate(${R_RACK.w / 2}, ${R_RACK.d / 2})`}
                      stroke="#1e1b18"
                      strokeWidth={1.6}
                      fill="none"
                    >
                      <circle cx={0} cy={0} r={11.5} fill="#fff7df" />
                      <ellipse cx={0} cy={0} rx={5.5} ry={11.5} />
                      <line x1={-11.5} y1={0} x2={11.5} y2={0} />
                      <line x1={-9.5} y1={-5.5} x2={9.5} y2={-5.5} />
                      <line x1={-9.5} y1={5.5} x2={9.5} y2={5.5} />
                      <line x1={0} y1={-11.5} x2={0} y2={11.5} />
                    </g>
                    {Array.from({ length: 4 }, (_, k) => (
                      <path
                        key={`rv-${k}`}
                        className="ik-detail"
                        d={`M${R_RACK.w - 41} ${11 + k * 6.5}h26`}
                      />
                    ))}
                  </>
                }
              />
              <Press
                label="Ping DNS Resolver Server"
                onPress={handleManualPing}
                data-hot={!isRedRequest}
              >
                <g>
                  <Box
                    {...R_KEY}
                    r={5}
                    top={
                      <>
                        <text className="ik-label fw-key" x={6} y={14}>
                          {isRedRequest ? "QUERY" : "200 OK"}
                        </text>
                        <circle
                          cx={R_KEY.w - 9.5}
                          cy={R_KEY.d / 2}
                          r={3.5}
                          fill={activeColor}
                          stroke="#1e1b18"
                          strokeWidth={1.2}
                        />
                      </>
                    }
                  />
                </g>
              </Press>
            </g>
          </g>
        )}

        {/* =================================================================
            PART 2: STAGE 2+ — IP BRIDGE PILL, SEQUENTIAL ARROWS & 4 OCTET CUBOIDS
           ================================================================= */}
        {stage >= 2 && bridgeVisible && (
          <g className="dns-to-octets-bridge animate-pill-pop">
            <g transform={`translate(${bridgePillX}, ${bridgePillY})`}>
              <rect
                x={-72}
                y={-12}
                width={144}
                height={24}
                rx={12}
                fill="#1e1b18"
                opacity={0.14}
              />
              <rect
                x={-72}
                y={-13.5}
                width={144}
                height={24}
                rx={12}
                fill="#f8e8bf"
                stroke="#1e1b18"
                strokeWidth={1.8}
              />
              <text
                x={0}
                y={2.5}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={9.6}
                fontWeight={700}
                fontFamily="'DM Mono', monospace"
              >
                {`IP = ${target.ip}`}
              </text>
            </g>

            {OCTET_CUBOIDS.map((_, idx) => {
              if (revealedOctets <= idx) return null;
              const [cx, cy] = CUBOID_BOTTOM_LEFT[idx];
              const isLatest = stage === 2 && revealedOctets === idx + 1;
              const startX = bridgePillX + 72;
              const startY = bridgePillY - 1;
              const endX = cx - 8;
              const endY = cy + 3;
              const ctrlX = (startX + endX) / 2;

              return (
                <g key={`ip-to-cuboid-arrow-${idx}`}>
                  <path
                    d={`M ${startX} ${startY} C ${ctrlX} ${startY}, ${ctrlX} ${endY}, ${endX} ${endY}`}
                    fill="none"
                    stroke={isLatest ? "#059669" : "var(--ink, #1e1b18)"}
                    strokeWidth={isLatest ? 2.6 : 1.8}
                    opacity={isLatest ? 1 : 0.45}
                    strokeLinecap="round"
                    className="animate-draw-arrow"
                  />
                  <path
                    d={`M ${endX + 2} ${endY} L ${endX - 6} ${endY - 4.2} L ${endX - 4.5} ${endY} L ${endX - 6} ${endY + 4.2} Z`}
                    fill={isLatest ? "#059669" : "var(--ink, #1e1b18)"}
                    opacity={isLatest ? 1 : 0.55}
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* Curved Elbow Arrows from each revealed Octet Cuboid -> Octet Range Pill -> Binary Pill */}
        {stage >= 2 &&
          OCTET_CUBOIDS.map((_, idx) => {
            const isRevealed = revealedOctets > idx;
            if (!isRevealed) return null;

            const [startX, startY] = CUBOID_TOP_CENTERS[idx];
            const rowY = BASE_ROW_Y + idx * ROW_GAP_Y;
            const labelLeftX = LABEL_COL_X - 54;
            const labelRightX = LABEL_COL_X + 54;
            const binaryLeftX = BINARY_COL_X - 58;
            const isHighlighted =
              selectedOctet === idx ||
              (selectedOctet === null &&
                stage === 2 &&
                revealedOctets === idx + 1);

            const cornerR = 10;
            const elbowPath = `M ${startX} ${startY - 2} L ${startX} ${rowY + cornerR} Q ${startX} ${rowY} ${startX + cornerR} ${rowY} L ${labelLeftX - 4} ${rowY}`;
            const binaryStr = to8BitBinary(target.octets[idx]);

            return (
              <g key={`octet-branch-${idx}`}>
                <path
                  d={elbowPath}
                  fill="none"
                  stroke={isHighlighted ? "#059669" : "var(--ink, #1e1b18)"}
                  strokeWidth={isHighlighted ? 2.5 : 1.9}
                  strokeLinecap="round"
                  className="animate-draw-arrow"
                />
                <path
                  d={`M ${labelLeftX - 2} ${rowY} L ${labelLeftX - 9.5} ${rowY - 4.2} L ${labelLeftX - 8} ${rowY} L ${labelLeftX - 9.5} ${rowY + 4.2} Z`}
                  fill={isHighlighted ? "#059669" : "var(--ink, #1e1b18)"}
                />

                <line
                  x1={labelRightX + 2}
                  y1={rowY}
                  x2={binaryLeftX - 4}
                  y2={rowY}
                  stroke={isHighlighted ? "#059669" : "var(--ink, #1e1b18)"}
                  strokeWidth={isHighlighted ? 2.5 : 1.9}
                  strokeLinecap="round"
                  className="animate-draw-arrow"
                />
                <path
                  d={`M ${binaryLeftX - 2} ${rowY} L ${binaryLeftX - 9.5} ${rowY - 4.2} L ${binaryLeftX - 8} ${rowY} L ${binaryLeftX - 9.5} ${rowY + 4.2} Z`}
                  fill={isHighlighted ? "#059669" : "var(--ink, #1e1b18)"}
                />

                {/* Octet Label Pill: [ First Octet / 0 - 255 ] */}
                <g
                  transform={`translate(${LABEL_COL_X}, ${rowY})`}
                  style={{ cursor: "pointer" }}
                  onClick={() => handleOctetClick(idx)}
                >
                  <g className="animate-pill-pop">
                    <rect
                      x={-52}
                      y={-12.5}
                      width={104}
                      height={26}
                      rx={13}
                      fill="#1e1b18"
                      opacity={0.14}
                    />
                    <rect
                      x={-52}
                      y={-14}
                      width={104}
                      height={26}
                      rx={13}
                      fill={isHighlighted ? "#fae5b2" : "#f6ebd1"}
                      stroke="#1e1b18"
                      strokeWidth={isHighlighted ? 2.1 : 1.5}
                    />
                    <text
                      x={0}
                      y={-2.5}
                      textAnchor="middle"
                      fill="#1e1b18"
                      fontSize={7.8}
                      fontWeight={700}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      {OCTET_TITLES[idx]}
                    </text>
                    <text
                      x={0}
                      y={7.2}
                      textAnchor="middle"
                      fill="#4a433b"
                      fontSize={7.2}
                      fontWeight={700}
                      fontFamily="'DM Mono', monospace"
                    >
                      0 - 255
                    </text>
                  </g>
                </g>

                {/* 8-Bit Binary Pill: [ 11000000 ] */}
                <g
                  transform={`translate(${BINARY_COL_X}, ${rowY})`}
                  style={{ cursor: "pointer" }}
                  onClick={() => handleOctetClick(idx)}
                >
                  <g
                    className="animate-pill-pop"
                    style={{ animationDelay: "140ms" }}
                  >
                    <rect
                      x={-56}
                      y={-12}
                      width={112}
                      height={25}
                      rx={12.5}
                      fill="#1e1b18"
                      opacity={0.14}
                    />
                    <rect
                      x={-56}
                      y={-13.5}
                      width={112}
                      height={25}
                      rx={12.5}
                      fill={isHighlighted ? "#d1fae5" : "#f6ebd1"}
                      stroke={isHighlighted ? "#059669" : "#1e1b18"}
                      strokeWidth={isHighlighted ? 2.1 : 1.5}
                    />
                    <text
                      x={0}
                      y={3.2}
                      textAnchor="middle"
                      fill="#1e1b18"
                      fontSize={10.8}
                      fontWeight={700}
                      letterSpacing="0.08em"
                      fontFamily="'DM Mono', monospace"
                    >
                      {binaryStr}
                    </text>
                  </g>
                </g>
              </g>
            );
          })}

        {/* Render the 4 3D Isometric Octet Cuboids in Stage 2+ */}
        {stage >= 2 &&
          OCTET_CUBOIDS.map((cuboid, idx) => {
            const val = target.octets[idx];
            const isRevealed = revealedOctets > idx;
            const isHighlighted =
              selectedOctet === idx ||
              (selectedOctet === null &&
                stage === 2 &&
                revealedOctets === idx + 1);

            return (
              <g
                key={`cuboid-${idx}`}
                className="animate-cuboid-drop"
                style={{ animationDelay: `${idx * 120}ms` }}
              >
                <Press
                  label={`Octet ${idx + 1}: decimal ${val}, binary ${to8BitBinary(val)}`}
                  onPress={() => handleOctetClick(idx)}
                  data-hot={isHighlighted}
                  className={`octet-cuboid-${idx}`}
                >
                  <g>
                    <Box
                      x={cuboid.x}
                      y={cuboid.y}
                      z={isHighlighted ? 4.5 : 0}
                      w={cuboid.w}
                      d={cuboid.d}
                      h={cuboid.h}
                      r={9}
                      top={
                        <>
                          <rect
                            className="ik-detail"
                            x={4.5}
                            y={4.5}
                            width={cuboid.w - 9}
                            height={cuboid.d - 9}
                            rx={6}
                            opacity={0.55}
                          />
                          <text
                            x={cuboid.w / 2}
                            y={cuboid.d / 2 + 5.5}
                            textAnchor="middle"
                            fill="#111827"
                            fontSize={17.5}
                            fontWeight={800}
                            fontFamily="'Space Grotesk', sans-serif"
                            opacity={isRevealed ? 1 : 0.18}
                          >
                            {isRevealed ? val : "?"}
                          </text>
                        </>
                      }
                    />
                  </g>
                </Press>
              </g>
            );
          })}

        {/* =================================================================
            PART 2B: STAGE 3 — CURLY BRACE + BINARY REPRESENTATION CARD + TOTAL BITS CARD
                     Positioned in direct horizontal alignment with the 4 Binary Pills!
           ================================================================= */}
        {stage >= 3 && braceVisible && (
          <g className="binary-summary-braces">
            {/* Top half of Curly Brace `}` */}
            <path
              d={`M ${BRACE_START_X} ${BRACE_TOP_Y} Q ${BRACE_START_X + 12} ${BRACE_TOP_Y} ${BRACE_START_X + 12} ${BRACE_TOP_Y + 14} L ${BRACE_START_X + 12} ${BRACE_MID_Y - 10} Q ${BRACE_START_X + 12} ${BRACE_MID_Y} ${BRACE_TIP_X} ${BRACE_MID_Y}`}
              fill="none"
              stroke="var(--ink, #1e1b18)"
              strokeWidth={2.4}
              strokeLinecap="round"
              className="animate-draw-arrow"
            />
            {/* Bottom half of Curly Brace `}` */}
            <path
              d={`M ${BRACE_START_X} ${BRACE_BOT_Y} Q ${BRACE_START_X + 12} ${BRACE_BOT_Y} ${BRACE_START_X + 12} ${BRACE_BOT_Y - 14} L ${BRACE_START_X + 12} ${BRACE_MID_Y + 10} Q ${BRACE_START_X + 12} ${BRACE_MID_Y} ${BRACE_TIP_X} ${BRACE_MID_Y}`}
              fill="none"
              stroke="var(--ink, #1e1b18)"
              strokeWidth={2.4}
              strokeLinecap="round"
              className="animate-draw-arrow"
            />
            {/* Horizontal Arrow from Curly Brace Tip straight into the Binary Representation Card! */}
            <line
              x1={BRACE_TIP_X}
              y1={BRACE_MID_Y}
              x2={CARDS_LEFT_X - 5}
              y2={BRACE_MID_Y}
              stroke="var(--ink, #1e1b18)"
              strokeWidth={2.5}
              strokeLinecap="round"
              className="animate-draw-arrow"
            />
            <path
              d={`M ${CARDS_LEFT_X - 2} ${BRACE_MID_Y} L ${CARDS_LEFT_X - 10.5} ${BRACE_MID_Y - 4.8} L ${CARDS_LEFT_X - 8.5} ${BRACE_MID_Y} L ${CARDS_LEFT_X - 10.5} ${BRACE_MID_Y + 4.8} Z`}
              fill="var(--ink, #1e1b18)"
            />
          </g>
        )}

        {/* Top Card: [ 📄 | Binary Representation ] -> 11000000.10000000.10101000.00101011 */}
        {stage >= 3 && binaryCardVisible && (
          <g transform={`translate(${CARDS_LEFT_X}, ${BINARY_CARD_Y})`}>
            <g className="animate-card-slide">
              <rect
                x={3}
                y={4}
                width={CARD_WIDTH}
                height={CARD_HEIGHT}
                rx={6}
                fill="#1e1b18"
                opacity={0.14}
              />
              <rect
                x={0}
                y={0}
                width={CARD_WIDTH}
                height={CARD_HEIGHT}
                rx={6}
                fill="#f6ebd1"
                stroke="#1e1b18"
                strokeWidth={1.6}
              />

              {/* Binary Document Icon on top-left */}
              <g transform="translate(14, 10)">
                <path
                  d="M 0 2.5 A 2.5 2.5 0 0 1 2.5 0 L 13 0 L 18 5 L 18 20.5 A 2.5 2.5 0 0 1 15.5 23 L 2.5 23 A 2.5 2.5 0 0 1 0 20.5 Z"
                  fill="#1e1b18"
                />
                <path d="M 13 0 L 13 5 L 18 5 Z" fill="#f6ebd1" />
                <text
                  x={9}
                  y={10.5}
                  textAnchor="middle"
                  fill="#f6ebd1"
                  fontSize={4.8}
                  fontWeight={700}
                  fontFamily="'DM Mono', monospace"
                >
                  010
                </text>
                <text
                  x={9}
                  y={16}
                  textAnchor="middle"
                  fill="#f6ebd1"
                  fontSize={4.8}
                  fontWeight={700}
                  fontFamily="'DM Mono', monospace"
                >
                  101
                </text>
                <line
                  x1={3.5}
                  y1={19.5}
                  x2={14.5}
                  y2={19.5}
                  stroke="#f6ebd1"
                  strokeWidth={1.1}
                />
              </g>

              {/* Pink/Mauve Inner Header Banner: [ Binary Representation ] */}
              <rect
                x={42}
                y={10}
                width={222}
                height={22}
                rx={4.5}
                fill="#e7bfd7"
                stroke="#c59ab4"
                strokeWidth={1}
              />
              <text
                x={153}
                y={24.5}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={10.8}
                fontWeight={700}
                fontFamily="'Space Grotesk', sans-serif"
              >
                Binary Representation
              </text>

              {/* Full 32-Bit Dotted Binary String */}
              <text
                x={CARD_WIDTH / 2}
                y={51.5}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={10.3}
                fontWeight={700}
                letterSpacing="0.02em"
                fontFamily="'DM Mono', monospace"
              >
                {fullBinaryDotted}
              </text>
            </g>
          </g>
        )}

        {/* Bottom Card: [ Total Bits ] -> 4 × 8 = 32 Bits = 4 Bytes = IPv4 */}
        {stage >= 3 && totalBitsCardVisible && (
          <g transform={`translate(${CARDS_LEFT_X}, ${TOTAL_BITS_CARD_Y})`}>
            <g className="animate-card-slide">
              <rect
                x={3}
                y={4}
                width={CARD_WIDTH}
                height={CARD_HEIGHT}
                rx={6}
                fill="#1e1b18"
                opacity={0.14}
              />
              <rect
                x={0}
                y={0}
                width={CARD_WIDTH}
                height={CARD_HEIGHT}
                rx={6}
                fill="#f6ebd1"
                stroke="#1e1b18"
                strokeWidth={1.6}
              />

              {/* Pink/Mauve Inner Header Banner: [ Total Bits ] */}
              <rect
                x={42}
                y={10}
                width={204}
                height={22}
                rx={4.5}
                fill="#e7bfd7"
                stroke="#c59ab4"
                strokeWidth={1}
              />
              <text
                x={144}
                y={24.5}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={11}
                fontWeight={700}
                fontFamily="'Space Grotesk', sans-serif"
              >
                Total Bits
              </text>

              {/* Equation: 4 × 8 = 32 Bits = 4 Bytes = IPv4 */}
              <text
                x={CARD_WIDTH / 2}
                y={51.5}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={11.5}
                fontWeight={700}
                fontFamily="'Space Grotesk', sans-serif"
              >
                4 × 8 = 32 Bits = 4 Bytes = IPv4
              </text>
            </g>
          </g>
        )}

        {/* =================================================================
            PART 3: BIDIRECTIONAL CONNECTION LINE + RED/GREEN PACKET DOT
           ================================================================= */}
        {stage >= 1 && connectionActive && (
          <g className="dns-connection-layer">
            <line
              x1={lineStartX}
              y1={lineStartY}
              x2={lineEndX}
              y2={lineEndY}
              stroke="var(--ink, #1e1b18)"
              strokeWidth={2.4}
              strokeLinecap="round"
            />

            {isRedRequest ? (
              <line
                x1={lineStartX}
                y1={lineStartY}
                x2={dotX}
                y2={dotY}
                stroke="#ef4444"
                strokeWidth={3.2}
                strokeLinecap="round"
              />
            ) : (
              <line
                x1={lineEndX}
                y1={lineEndY}
                x2={dotX}
                y2={dotY}
                stroke="#10b981"
                strokeWidth={3.2}
                strokeLinecap="round"
              />
            )}

            <g
              transform={`translate(${lineStartX}, ${lineStartY}) rotate(${
                (Math.atan2(-uy, -ux) * 180) / Math.PI
              })`}
            >
              <path
                d="M 0 0 L -9.5 -4.8 L -7.2 0 L -9.5 4.8 Z"
                fill={isGreenResponse ? "#10b981" : "var(--ink, #1e1b18)"}
                stroke="var(--ink, #1e1b18)"
                strokeWidth={1}
                strokeLinejoin="round"
              />
            </g>

            <g
              transform={`translate(${lineEndX}, ${lineEndY}) rotate(${
                (Math.atan2(uy, ux) * 180) / Math.PI
              })`}
            >
              <path
                d="M 0 0 L -9.5 -4.8 L -7.2 0 L -9.5 4.8 Z"
                fill={isRedRequest ? "#ef4444" : "var(--ink, #1e1b18)"}
                stroke="var(--ink, #1e1b18)"
                strokeWidth={1}
                strokeLinejoin="round"
              />
            </g>

            <circle
              cx={refGreenX}
              cy={refGreenY}
              r={4.2}
              fill="#86efac"
              opacity={0.65}
            />
            <circle
              cx={refRedX}
              cy={refRedY}
              r={4.2}
              fill="#fca5a5"
              opacity={0.65}
            />

            {isRedRequest && (
              <Signal
                key={`sig-out-${pulseKey}`}
                points={SIGNAL_OUT}
                duration={750}
              />
            )}
            {isGreenResponse && (
              <Signal
                key={`sig-back-${pulseKey}`}
                points={SIGNAL_BACK}
                duration={750}
              />
            )}

            <circle cx={dotX} cy={dotY} r={10} fill={activeGlow} />
            <circle
              cx={dotX}
              cy={dotY}
              r={5.8}
              fill={activeColor}
              stroke="#1e1b18"
              strokeWidth={2}
            />
            <circle
              cx={dotX - 1.6}
              cy={dotY - 1.6}
              r={1.6}
              fill="#ffffff"
              opacity={0.85}
            />
          </g>
        )}

        {/* =================================================================
            PART 4: LAPTOP & SECURITY KEY (Always present from Step 1)
           ================================================================= */}
        <g className="laptop-station">
          <Box
            {...L_BASE}
            r={10}
            top={[
              [8, 8],
              [L_BASE.w - 8, 8],
              [8, L_BASE.d - 8],
              [L_BASE.w - 8, L_BASE.d - 8],
            ].map(([cx, cy]) => (
              <circle
                key={`lb-${cx}-${cy}`}
                className="ik-fill"
                cx={cx}
                cy={cy}
                r={1.6}
              />
            ))}
          />
          <Box
            {...L_DECK}
            r={5}
            top={
              <>
                <path
                  className="ik-detail"
                  d={`M4 ${L_LID.d + 2}h${L_DECK.w - 8}`}
                />
                {L_KEYS.map((key) => (
                  <rect
                    key={key.k}
                    className="ik-detail"
                    x={key.x}
                    y={key.y}
                    width={5.6}
                    height={5.6}
                    rx={1}
                  />
                ))}
                <rect
                  className="ik-detail"
                  x={11.6}
                  y={29.4}
                  width={12.4}
                  height={5.6}
                  rx={1}
                />
                <rect
                  className="ik-detail"
                  x={25.2}
                  y={29.4}
                  width={53.6}
                  height={5.6}
                  rx={1}
                />
                <rect
                  className="ik-detail"
                  x={80}
                  y={29.4}
                  width={12.4}
                  height={5.6}
                  rx={1}
                />
                <rect
                  className="ik-detail"
                  x={33}
                  y={41}
                  width={38}
                  height={22}
                  rx={2.4}
                />
              </>
            }
            front={
              <path className="ik-detail" d={`M${L_DECK.w / 2 - 9} 1.4h18`} />
            }
            side={
              <>
                <rect
                  className="ik-well"
                  x={38}
                  y={2}
                  width={9}
                  height={3}
                  rx={0.8}
                />
                <circle cx={54} cy={3.5} r={1.1} fill={activeColor} />
              </>
            }
          />
          <Box
            {...L_LID}
            r={2}
            front={
              <>
                <defs>
                  <clipPath id={`${clip}-screen`}>
                    <rect
                      x={L_SCREEN.x}
                      y={L_SCREEN.y}
                      width={L_SCREEN.w}
                      height={L_SCREEN.h}
                      rx={3}
                    />
                  </clipPath>
                </defs>
                <circle className="ik-fill" cx={L_LID.w / 2} cy={2.5} r={0.9} />
                <rect
                  className="ik-screen"
                  x={L_SCREEN.x}
                  y={L_SCREEN.y}
                  width={L_SCREEN.w}
                  height={L_SCREEN.h}
                  rx={3}
                />
                <g clipPath={`url(#${clip}-screen)`}>
                  <rect
                    x={L_SCREEN.x}
                    y={L_SCREEN.y}
                    width={L_SCREEN.w}
                    height={L_SCREEN.h}
                    fill="#0284c7"
                  />
                  <text
                    x={L_SCREEN.x + 4}
                    y={L_SCREEN.y + 18}
                    fill="#e0f2fe"
                    fontSize={6.2}
                    fontWeight={700}
                    fontFamily="'DM Mono', monospace"
                  >
                    17:15
                  </text>
                  <rect
                    x={L_SCREEN.x + 25}
                    y={L_SCREEN.y + 5}
                    width={L_SCREEN.w - 29}
                    height={35}
                    rx={2}
                    fill="#ffffff"
                  />
                  <circle cx={L_SCREEN.x + 29} cy={L_SCREEN.y + 8.5} r={1.1} fill="#ef4444" />
                  <circle cx={L_SCREEN.x + 32.5} cy={L_SCREEN.y + 8.5} r={1.1} fill="#f59e0b" />
                  <circle cx={L_SCREEN.x + 36} cy={L_SCREEN.y + 8.5} r={1.1} fill="#10b981" />
                  <rect
                    x={L_SCREEN.x + 28}
                    y={L_SCREEN.y + 12}
                    width={L_SCREEN.w - 35}
                    height={7}
                    rx={1.2}
                    fill={
                      !connectionActive
                        ? "#6366f1"
                        : isGreenResponse
                          ? "#38bdf8"
                          : "#818cf8"
                    }
                  />
                  {[0, 1, 2].map((row) => (
                    <g key={row} transform={`translate(0, ${row * 5.2})`}>
                      <circle
                        cx={L_SCREEN.x + 31}
                        cy={L_SCREEN.y + 23.5}
                        r={1.4}
                        fill="#ec4899"
                      />
                      <rect
                        x={L_SCREEN.x + 35}
                        y={L_SCREEN.y + 22.4}
                        width={18}
                        height={2.2}
                        rx={1}
                        fill="#bae6fd"
                      />
                    </g>
                  ))}
                  <rect
                    x={L_SCREEN.x}
                    y={L_SCREEN.y + L_SCREEN.h - 7.5}
                    width={L_SCREEN.w}
                    height={7.5}
                    fill="#0f172a"
                  />
                  <circle
                    cx={L_SCREEN.x + 6}
                    cy={L_SCREEN.y + L_SCREEN.h - 3.8}
                    r={1.8}
                    fill={activeColor}
                  />
                  <text
                    x={L_SCREEN.x + L_SCREEN.w / 2 + 3}
                    y={L_SCREEN.y + L_SCREEN.h - 2.2}
                    fill="#f8fafc"
                    fontSize={4.5}
                    fontWeight={700}
                    textAnchor="middle"
                    fontFamily="'DM Mono', monospace"
                  >
                    {!connectionActive
                      ? `READY · ${target.domain}`
                      : isRedRequest
                        ? `GET ${target.domain}`
                        : `IP ${target.ip}`}
                  </text>
                </g>
                <path
                  className="ik-detail"
                  d={`M${L_LID.w / 2 - 12} ${L_LID.h - 4}h24`}
                />
              </>
            }
          />
          <Box {...L_PLUG} r={0.8} />
          <Box
            {...L_KEY}
            r={4}
            top={
              <>
                <circle
                  className="ik-detail"
                  cx={L_DISC.x - L_KEY.x + L_DISC.w / 2}
                  cy={L_KEY.d / 2}
                  r={L_DISC.w / 2 + 2.4}
                />
                <circle
                  cx={L_KEY.w - 6}
                  cy={L_KEY.d / 2}
                  r={2.8}
                  fill={activeColor}
                />
                <path className="ik-detail" d={`M4 5v${L_KEY.d - 10}`} />
              </>
            }
            side={
              <path className="ik-detail" d={`M3 ${L_KEY.h / 2}h${L_KEY.d - 6}`} />
            }
          />
          {!aiming ? (
            <Ripple
              x={L_DISC.x}
              y={L_DISC.y}
              z={L_DISC.z}
              w={L_DISC.w}
              d={L_DISC.d}
              r={L_DISC.w / 2}
            />
          ) : null}
          <Press
            label={`Touch key to query DNS for ${target.domain}`}
            onPress={handleManualPing}
            data-hot={isRedRequest}
            className="sk-disc"
          >
            <g>
              <Box
                {...L_DISC}
                r={L_DISC.w / 2}
                top={
                  <>
                    <circle
                      className="ik-detail"
                      cx={L_DISC.w / 2}
                      cy={L_DISC.d / 2}
                      r={3.8}
                    />
                    <circle
                      className="ik-detail"
                      cx={L_DISC.w / 2}
                      cy={L_DISC.d / 2}
                      r={1.8}
                    />
                  </>
                }
              />
            </g>
          </Press>
        </g>

        {/* =================================================================
            PART 5: FLOATING CALLOUT PILLS
           ================================================================= */}

        {/* Always visible: [ 🌐 https://Example.com ] above Laptop */}
        <g
          transform={`translate(${urlPillX}, ${urlPillY})`}
          style={{ cursor: "pointer" }}
          onClick={handleManualPing}
        >
          <rect
            x={-84}
            y={-12}
            width={168}
            height={26}
            rx={13}
            fill="#1e1b18"
            opacity={0.15}
          />
          <rect
            x={-84}
            y={-13.5}
            width={168}
            height={26}
            rx={13}
            fill="#ffffff"
            stroke="#1e1b18"
            strokeWidth={1.8}
          />
          <g transform="translate(-67, -0.5)">
            <circle cx={0} cy={0} r={6.2} fill="#1e1b18" />
            <ellipse
              cx={0}
              cy={0}
              rx={2.8}
              ry={5.6}
              fill="none"
              stroke="#ffffff"
              strokeWidth={1.1}
            />
            <line
              x1={-5.6}
              y1={0}
              x2={5.6}
              y2={0}
              stroke="#ffffff"
              strokeWidth={1.1}
            />
            <line
              x1={0}
              y1={-5.6}
              x2={0}
              y2={5.6}
              stroke="#ffffff"
              strokeWidth={1.1}
            />
          </g>
          <text
            x={6}
            y={3.2}
            textAnchor="middle"
            fill="#1e1b18"
            fontSize={10.5}
            fontWeight={600}
            fontFamily="'DM Mono', monospace"
          >
            {`https://${target.domain}`}
          </text>
        </g>

        {/* Always visible: [ 👤 You ] below Laptop */}
        <g transform={`translate(${youPillX}, ${youPillY})`}>
          <rect
            x={-34}
            y={-11.5}
            width={68}
            height={24}
            rx={12}
            fill="#1e1b18"
            opacity={0.15}
          />
          <rect
            x={-34}
            y={-13}
            width={68}
            height={24}
            rx={12}
            fill="#ffffff"
            stroke="#1e1b18"
            strokeWidth={1.8}
          />
          <g
            transform="translate(-14, -1.5)"
            fill="#1e1b18"
            stroke="#1e1b18"
            strokeWidth={1.2}
            strokeLinecap="round"
          >
            <circle cx={0} cy={-2.8} r={2.6} />
            <path d="M -4.8 4.8 a 4.8 4.8 0 0 1 9.6 0 Z" />
          </g>
          <text
            x={8}
            y={2.8}
            textAnchor="middle"
            fill="#1e1b18"
            fontSize={10.8}
            fontWeight={700}
            fontFamily="'Space Grotesk', sans-serif"
          >
            You
          </text>
        </g>

        {/* Visible once DNS Server has landed & connected (Stage 1+): */}
        {stage >= 1 && serverLanded && (
          <>
            <g transform={`translate(${topIpPillX}, ${topIpPillY})`}>
              <g className="animate-pill-pop">
                <rect
                  x={-76}
                  y={-12}
                  width={152}
                  height={26}
                  rx={13}
                  fill="#1e1b18"
                  opacity={0.15}
                />
                <rect
                  x={-76}
                  y={-13.5}
                  width={152}
                  height={26}
                  rx={13}
                  fill={isGreenResponse ? "#d1fae5" : "#f8e8bf"}
                  stroke={isGreenResponse ? "#059669" : "#1e1b18"}
                  strokeWidth={1.9}
                />
                <circle
                  cx={-60}
                  cy={-0.5}
                  r={3.8}
                  fill="#10b981"
                  stroke="#1e1b18"
                  strokeWidth={1.2}
                />
                <text
                  x={6}
                  y={3}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={10}
                  fontWeight={700}
                  fontFamily="'DM Mono', monospace"
                >
                  {`IP = ${target.ip}`}
                </text>
              </g>
            </g>

            <g transform={`translate(${wherePillX}, ${wherePillY})`}>
              <g className="animate-pill-pop">
                <rect
                  x={-84}
                  y={-12}
                  width={168}
                  height={25}
                  rx={12.5}
                  fill="#1e1b18"
                  opacity={0.15}
                />
                <rect
                  x={-84}
                  y={-13.5}
                  width={168}
                  height={25}
                  rx={12.5}
                  fill={isRedRequest ? "#fee2e2" : "#ffffff"}
                  stroke={isRedRequest ? "#dc2626" : "#1e1b18"}
                  strokeWidth={1.9}
                />
                <circle
                  cx={-69}
                  cy={-1}
                  r={3.8}
                  fill={activeColor}
                  stroke="#1e1b18"
                  strokeWidth={1.2}
                />
                <text
                  x={5}
                  y={2.8}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={9.8}
                  fontWeight={600}
                  fontFamily="'DM Mono', monospace"
                >
                  {`where is ${target.domain.toLowerCase()} ?`}
                </text>
              </g>
            </g>
          </>
        )}

        {/* =================================================================
            PART 6: STAGE 4 (STEP 5) — CIDR NOTATION (/24, /16, /08)
            Network Prefix (Constant / Fix) + Host Identifier (Changes 1 - 255)
           ================================================================= */}
        {stage === 4 && (
          <g key="stage-4-cidr-scene">
            {/* 1. Bottom-Left [ 🌐 IP = 192.128.168.43/24 ] Pill + Horizontal Arrow */}
            <g>
              <g transform={`translate(${CIDR_IP_PILL_X}, ${CIDR_IP_PILL_Y})`}>
                <g
                  className="animate-pill-pop"
                  style={{ animationDelay: "260ms" }}
                >
                  <rect
                    x={2}
                    y={3}
                    width={CIDR_IP_PILL_W}
                    height={CIDR_IP_PILL_H}
                    rx={CIDR_IP_PILL_H / 2}
                    fill="#1e1b18"
                    opacity={0.15}
                  />
                  <rect
                    x={0}
                    y={0}
                    width={CIDR_IP_PILL_W}
                    height={CIDR_IP_PILL_H}
                    rx={CIDR_IP_PILL_H / 2}
                    fill="#f6ebd1"
                    stroke="#1e1b18"
                    strokeWidth={1.8}
                  />

                  {/* Crisp Wireframe Globe Icon */}
                  <g
                    transform={`translate(15, ${CIDR_IP_PILL_H / 2})`}
                    fill="none"
                    stroke="#1e1b18"
                    strokeWidth={1.25}
                  >
                    <circle cx={0} cy={0} r={8.2} fill="#ffffff" />
                    <ellipse cx={0} cy={0} rx={4} ry={8.2} />
                    <line x1={-8.2} y1={0} x2={8.2} y2={0} />
                    <line x1={-7} y1={-4.1} x2={7} y2={-4.1} />
                    <line x1={-7} y1={4.1} x2={7} y2={4.1} />
                    <line x1={0} y1={-8.2} x2={0} y2={8.2} />
                  </g>

                  <text
                    x={29}
                    y={18}
                    fill="#1e1b18"
                    fontSize={11.4}
                    fontWeight={700}
                    fontFamily="'Space Grotesk', sans-serif"
                  >
                    <tspan>{`IP = ${cidrProfile.ip} `}</tspan>
                    <tspan fill="#ef4444" fontWeight={800}>
                      {cidrProfile.suffix}
                    </tspan>
                  </text>
                </g>
              </g>

              {/* Straight Horizontal Right Arrow toward the 4 Left Octet Cuboids */}
              <g>
                <line
                  x1={CIDR_IP_PILL_X + CIDR_IP_PILL_W + 6}
                  y1={CIDR_IP_PILL_Y + CIDR_IP_PILL_H / 2}
                  x2={CIDR_IP_PILL_X + CIDR_IP_PILL_W + 62}
                  y2={CIDR_IP_PILL_Y + CIDR_IP_PILL_H / 2}
                  stroke="var(--ink, #1e1b18)"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  className="animate-draw-arrow"
                  style={{ animationDelay: "380ms" }}
                />
                <path
                  d={`M ${CIDR_IP_PILL_X + CIDR_IP_PILL_W + 65} ${CIDR_IP_PILL_Y + CIDR_IP_PILL_H / 2} L ${CIDR_IP_PILL_X + CIDR_IP_PILL_W + 56.5} ${CIDR_IP_PILL_Y + CIDR_IP_PILL_H / 2 - 4.4} L ${CIDR_IP_PILL_X + CIDR_IP_PILL_W + 58.2} ${CIDR_IP_PILL_Y + CIDR_IP_PILL_H / 2} L ${CIDR_IP_PILL_X + CIDR_IP_PILL_W + 56.5} ${CIDR_IP_PILL_Y + CIDR_IP_PILL_H / 2 + 4.4} Z`}
                  fill="var(--ink, #1e1b18)"
                  className="animate-pill-pop"
                  style={{ animationDelay: "560ms" }}
                />
              </g>
            </g>

            {/* 3. Left-Center Diagonal Row of 4 Isometric Octet Cuboids (192 · 168 · 1 · 0) */}
            {CIDR_LEFT_CUBOIDS.map((cuboid, idx) => {
              const val = cidrProfile.octets[idx];
              const isSelected = selectedOctet === idx;
              return (
                <g
                  key={`cidr-left-cuboid-${idx}`}
                  className="animate-cuboid-drop"
                  style={{ animationDelay: `${280 + idx * 95}ms` }}
                >
                  <Press
                    label={`Octet ${idx + 1}: ${val} (${idx < cidrPrefixOctets ? "Network prefix" : "Host identifier"})`}
                    onPress={() => handleOctetClick(idx)}
                    data-hot={isSelected}
                    className={`octet-cuboid-${idx}`}
                  >
                    <g>
                      <Box
                        x={cuboid.x}
                        y={cuboid.y}
                        z={isSelected ? 4 : 0}
                        w={cuboid.w}
                        d={cuboid.d}
                        h={cuboid.h}
                        r={9}
                        top={
                          <>
                            <rect
                              className="ik-detail"
                              x={4.5}
                              y={4.5}
                              width={cuboid.w - 9}
                              height={cuboid.d - 9}
                              rx={6}
                              opacity={0.55}
                            />
                            <text
                              x={cuboid.w / 2}
                              y={cuboid.d / 2 + 5.5}
                              textAnchor="middle"
                              fill="#111827"
                              fontSize={17.5}
                              fontWeight={800}
                              fontFamily="'Space Grotesk', sans-serif"
                            >
                              {val}
                            </text>
                          </>
                        }
                      />
                    </g>
                  </Press>
                </g>
              );
            })}

            {/* 4. Tilted Curly Brace + Elbow Arrows -> [ Network prefix ] & [ Host identifier ] */}
            {cidrArrowsReady && (
              <g className="cidr-split-arrows">
                <g key={`cidr-arrows-${cidrPrefixBits}`}>
                  {/* Network Prefix Tilted Curly Brace (when >= 2 network octets) */}
                  {netBraceInfo && (
                    <>
                      <path
                        d={netBraceInfo.leftPath}
                        fill="none"
                        stroke="var(--ink, #1e1b18)"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                        className="animate-draw-arrow"
                      />
                      <path
                        d={netBraceInfo.rightPath}
                        fill="none"
                        stroke="var(--ink, #1e1b18)"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                        className="animate-draw-arrow"
                      />
                    </>
                  )}

                  {/* Vertical-to-Right Elbow Arrow into [ Network prefix ] */}
                  <path
                    d={netElbowPath}
                    fill="none"
                    stroke="var(--ink, #1e1b18)"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    className="animate-draw-arrow"
                  />
                  <path
                    d={`M ${netArrowTargetX + 3} ${netArrowTargetY} L ${netArrowTargetX - 5.5} ${netArrowTargetY - 4.4} L ${netArrowTargetX - 3.8} ${netArrowTargetY} L ${netArrowTargetX - 5.5} ${netArrowTargetY + 4.4} Z`}
                    fill="var(--ink, #1e1b18)"
                  />

                  {/* Subtle Flowing Coral Signal Dot along Network Prefix Arrow */}
                  <g>
                    <circle r={6.5} fill="rgba(244, 63, 94, 0.22)" />
                    <circle
                      r={3.3}
                      fill="#f43f5e"
                      stroke="#ffffff"
                      strokeWidth={1.1}
                    />
                    <animateMotion
                      dur="2.8s"
                      repeatCount="indefinite"
                      path={netElbowPath}
                    />
                  </g>

                  {/* Host Identifier Tilted Curly Brace (when /16 or /08 has >= 2 host octets) */}
                  {hostBraceInfo && (
                    <>
                      <path
                        d={hostBraceInfo.leftPath}
                        fill="none"
                        stroke="var(--ink, #1e1b18)"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                        className="animate-draw-arrow"
                      />
                      <path
                        d={hostBraceInfo.rightPath}
                        fill="none"
                        stroke="var(--ink, #1e1b18)"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                        className="animate-draw-arrow"
                      />
                    </>
                  )}

                  {/* Vertical-to-Right Elbow Arrow into [ Host identifier ] */}
                  <path
                    d={hostElbowPath}
                    fill="none"
                    stroke="var(--ink, #1e1b18)"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    className="animate-draw-arrow"
                    style={{ animationDelay: "120ms" }}
                  />
                  <path
                    d={`M ${hostArrowTargetX + 3} ${hostArrowTargetY} L ${hostArrowTargetX - 5.5} ${hostArrowTargetY - 4.4} L ${hostArrowTargetX - 3.8} ${hostArrowTargetY} L ${hostArrowTargetX - 5.5} ${hostArrowTargetY + 4.4} Z`}
                    fill="var(--ink, #1e1b18)"
                  />

                  {/* Subtle Flowing Sky-Blue Signal Dot along Host Identifier Arrow */}
                  <g>
                    <circle r={6.5} fill="rgba(59, 130, 246, 0.24)" />
                    <circle
                      r={3.3}
                      fill="#2563eb"
                      stroke="#ffffff"
                      strokeWidth={1.1}
                    />
                    <animateMotion
                      dur="2.8s"
                      begin="-1.4s"
                      repeatCount="indefinite"
                      path={hostElbowPath}
                    />
                  </g>
                </g>

                {/* Top Center-Right Box: [ Network prefix ] */}
                <g
                  transform={`translate(${CIDR_MID_PILL_X}, ${CIDR_NET_PILL_Y})`}
                >
                  <g
                    className="animate-pill-pop"
                    style={{ animationDelay: "180ms" }}
                  >
                    <rect
                      x={2}
                      y={3}
                      width={CIDR_MID_PILL_W}
                      height={CIDR_MID_PILL_H}
                      rx={6.5}
                      fill="#1e1b18"
                      opacity={0.13}
                    />
                    <rect
                      x={0}
                      y={0}
                      width={CIDR_MID_PILL_W}
                      height={CIDR_MID_PILL_H}
                      rx={6.5}
                      fill="#f6ebd1"
                      stroke="#1e1b18"
                      strokeWidth={1.35}
                    />
                    <text
                      x={CIDR_MID_PILL_W / 2}
                      y={22}
                      textAnchor="middle"
                      fill="#111111"
                      fontSize={14.5}
                      fontWeight={700}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      Network prefix
                    </text>
                    <text
                      x={CIDR_MID_PILL_W / 2}
                      y={CIDR_MID_PILL_H + 18}
                      textAnchor="middle"
                      fill="var(--ink, #1e1b18)"
                      fontSize={11.5}
                      fontWeight={600}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      {cidrProfile.netSubLabel}
                    </text>
                  </g>
                </g>

                {/* Bottom Center-Right Box: [ Host identifier ] */}
                <g
                  transform={`translate(${CIDR_MID_PILL_X}, ${CIDR_HOST_PILL_Y})`}
                >
                  <g
                    className="animate-pill-pop"
                    style={{ animationDelay: "280ms" }}
                  >
                    <rect
                      x={2}
                      y={3}
                      width={CIDR_MID_PILL_W}
                      height={CIDR_MID_PILL_H}
                      rx={6.5}
                      fill="#1e1b18"
                      opacity={0.13}
                    />
                    <rect
                      x={0}
                      y={0}
                      width={CIDR_MID_PILL_W}
                      height={CIDR_MID_PILL_H}
                      rx={6.5}
                      fill="#f6ebd1"
                      stroke="#1e1b18"
                      strokeWidth={1.35}
                    />
                    <text
                      x={CIDR_MID_PILL_W / 2}
                      y={22}
                      textAnchor="middle"
                      fill="#111111"
                      fontSize={14.5}
                      fontWeight={700}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      Host identifier
                    </text>
                    <text
                      x={CIDR_MID_PILL_W / 2}
                      y={CIDR_MID_PILL_H + 18}
                      textAnchor="middle"
                      fill="var(--ink, #1e1b18)"
                      fontSize={11.5}
                      fontWeight={600}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      {cidrProfile.hostSubLabel}
                    </text>
                  </g>
                </g>
              </g>
            )}

            {/* 5. Right-Side Separated 3D Cuboids: Constant / Fix (Top) vs. Changes (1 - 255) (Bottom) */}
            {cidrRightReady && (
              <g className="cidr-right-split-group">
                {/* Arrival / Change Pulse Ring under the Host Cuboid */}
                {cidrHostRingKey > 0 && (
                  <ellipse
                    key={`cidr-host-pulse-${cidrHostRingKey}`}
                    cx={lastHostShadowX}
                    cy={lastHostShadowY + 6}
                    rx={58}
                    ry={28}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    style={{
                      transformBox: "fill-box",
                      transformOrigin: "center",
                      animation: "landing-shadow-ring 700ms ease-out both",
                    }}
                  />
                )}

                {[0, 1, 2, 3].map((idx) => {
                  const [rx, ry] = cidrRightPos[idx]!;
                  const isConst = idx < cidrPrefixOctets;
                  const displayVal =
                    idx === 3 && cidrHostOverride !== null
                      ? cidrHostOverride
                      : cidrProfile.octets[idx];
                  const zLift = isConst && cidrConstLockPulse ? 3.5 : 0;

                  return (
                    <g
                      key={`cidr-right-cuboid-${idx}`}
                      className="animate-cuboid-drop"
                      style={{
                        animationDelay: isConst
                          ? `${idx * 85}ms`
                          : `${240 + (idx - cidrPrefixOctets) * 85}ms`,
                      }}
                    >
                      <Press
                        label={
                          isConst
                            ? `Constant Network Octet ${idx + 1}: ${displayVal} (Fixed across network)`
                            : `Variable Host Octet ${idx + 1}: ${displayVal} (Click to cycle host ID)`
                        }
                        onPress={() => handleRightCidrCuboidClick(idx)}
                        data-hot={idx === 3 && cidrHostOverride !== null}
                        className={`octet-cuboid-${idx}`}
                      >
                        <g>
                          <Box
                            x={rx}
                            y={ry}
                            z={zLift}
                            w={CUBOID_W}
                            d={CUBOID_D}
                            h={CUBOID_H}
                            r={9}
                            top={
                              <>
                                <rect
                                  className="ik-detail"
                                  x={4.5}
                                  y={4.5}
                                  width={CUBOID_W - 9}
                                  height={CUBOID_D - 9}
                                  rx={6}
                                  opacity={0.55}
                                />
                                <text
                                  x={CUBOID_W / 2}
                                  y={CUBOID_D / 2 + 5.5}
                                  textAnchor="middle"
                                  fill="#111827"
                                  fontSize={17.5}
                                  fontWeight={800}
                                  fontFamily="'Space Grotesk', sans-serif"
                                >
                                  {displayVal}
                                </text>
                              </>
                            }
                          />
                        </g>
                      </Press>
                    </g>
                  );
                })}

                {/* Isometric Tilted Label above Constant Group: "Constant / Fix" */}
                <g
                  transform={`translate(${constLabelX.toFixed(1)}, ${constLabelY.toFixed(1)}) rotate(30)`}
                  pointerEvents="none"
                >
                  <g
                    className="animate-pill-pop"
                    style={{ animationDelay: "220ms" }}
                  >
                    <text
                      x={0}
                      y={0}
                      textAnchor="middle"
                      fill="var(--ink, #1e1b18)"
                      fontSize={14}
                      fontWeight={600}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      Constant / Fix
                    </text>
                  </g>
                </g>

                {/* Isometric Tilted Label above Variable Group: "Changes (0 - 255)" */}
                <g
                  transform={`translate(${varLabelX.toFixed(1)}, ${varLabelY.toFixed(1)}) rotate(30)`}
                  pointerEvents="none"
                >
                  <g
                    className="animate-pill-pop"
                    style={{ animationDelay: "380ms" }}
                  >
                    <text
                      x={0}
                      y={0}
                      textAnchor="middle"
                      fill="var(--ink, #1e1b18)"
                      fontSize={14}
                      fontWeight={600}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      {cidrProfile.changesLabel}
                    </text>
                  </g>
                </g>
              </g>
            )}
          </g>
        )}

        {/* =================================================================
            PART 7: STAGE 5 (STEP 6) — CIDR PREFIXES (/0–/32) & 32-BIT SUBNET MASK EXPLORER
            Interactive 4 Octet Bit Panels + Moving Boundary + 3D Mask Cuboids + Breakdown Bar!
           ================================================================= */}
        {stage === 5 && (
          <g key="stage-5-cidr-explorer">
            {/* 1. Four Interactive 8-Bit Octet Panels (Bit Weights 128..1 + Clickable Bit Tiles) */}
            {S5_CUBOID_LAYOUT.map(({ octIdx, panelX, panelCx, boxX, boxY }) => {
              const maskVal = s5Info.maskOctets[octIdx]!;
              const isFullNet = maskVal === 255;
              const isSplit = maskVal > 0 && maskVal < 255;
              const cuboidCls = isFullNet
                ? "octet-cuboid-0"
                : isSplit
                  ? "octet-cuboid-3"
                  : "octet-cuboid-1";
              const dropPath = `M ${panelCx} ${S5_PANEL_Y + S5_PANEL_H + 4} L ${panelCx} 206`;
              const octetPreset = (octIdx + 1) * 8;

              return (
                <g key={`s5-octet-group-${octIdx}`}>
                  {/* Top Octet Bit Panel */}
                  <g transform={`translate(${panelX}, ${S5_PANEL_Y})`}>
                    <g
                      className="animate-pill-pop"
                      style={{ animationDelay: `${octIdx * 75}ms` }}
                    >
                      <rect
                        x={2.5}
                        y={3.5}
                        width={S5_PANEL_W}
                        height={S5_PANEL_H}
                        rx={8}
                        fill="#1e1b18"
                        opacity={0.14}
                      />
                      <rect
                        x={0}
                        y={0}
                        width={S5_PANEL_W}
                        height={S5_PANEL_H}
                        rx={8}
                        fill="#f6ebd1"
                        stroke={isSplit ? "#1d4ed8" : "#1e1b18"}
                        strokeWidth={isSplit ? 2 : 1.5}
                      />

                      {/* Panel Header: Octet Title + Decimal Value Badge */}
                      <text
                        x={12}
                        y={18}
                        fill="#1e1b18"
                        fontSize={10.8}
                        fontWeight={800}
                        fontFamily="'Space Grotesk', sans-serif"
                      >
                        {`Octet ${octIdx + 1}`}
                      </text>
                      <rect
                        x={S5_PANEL_W - 60}
                        y={6}
                        width={50}
                        height={17}
                        rx={5}
                        fill={
                          isFullNet
                            ? "#cfe0f5"
                            : isSplit
                              ? "#fef3c7"
                              : "#d1fae5"
                        }
                        stroke="#1e1b18"
                        strokeWidth={1}
                      />
                      <text
                        x={S5_PANEL_W - 35}
                        y={18}
                        textAnchor="middle"
                        fill="#111111"
                        fontSize={10}
                        fontWeight={800}
                        fontFamily="'DM Mono', monospace"
                      >
                        {`= ${maskVal}`}
                      </text>

                      {/* 8 Bit Weights (128 .. 1) + Interactive Clickable Bit Tiles (1 / 0) */}
                      {BIT_WEIGHTS.map((weight, bIdx) => {
                        const globalBit = octIdx * 8 + bIdx;
                        const isOne = globalBit < explorerPrefix;
                        const bx = 9 + bIdx * 26;
                        return (
                          <g
                            key={`bit-${globalBit}`}
                            transform={`translate(${bx}, 27)`}
                            style={{ cursor: "pointer" }}
                            onClick={() => {
                              const nextP =
                                globalBit === 0 && explorerPrefix === 1
                                  ? 0
                                  : globalBit + 1;
                              handleSelectExplorerPrefix(nextP);
                            }}
                          >
                            <text
                              x={11.5}
                              y={11}
                              textAnchor="middle"
                              fill={isOne ? "#1d4ed8" : "#6e675b"}
                              fontSize={7.8}
                              fontWeight={isOne ? 800 : 600}
                              fontFamily="'DM Mono', monospace"
                            >
                              {weight}
                            </text>
                            <rect
                              x={0}
                              y={17}
                              width={23}
                              height={35}
                              rx={4.5}
                              fill={isOne ? "#3b82f6" : "#bbf7d0"}
                              stroke={isOne ? "#1e3a8a" : "#15803d"}
                              strokeWidth={1.2}
                            />
                            <text
                              x={11.5}
                              y={39.5}
                              textAnchor="middle"
                              fill={isOne ? "#ffffff" : "#14532d"}
                              fontSize={12}
                              fontWeight={800}
                              fontFamily="'DM Mono', monospace"
                            >
                              {isOne ? "1" : "0"}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  </g>

                  {/* Straight Vertical Drop Arrow -> 3D Subnet Mask Cuboid */}
                  <g>
                    <path
                      d={dropPath}
                      fill="none"
                      stroke={isFullNet || isSplit ? "#1d4ed8" : "var(--ink, #1e1b18)"}
                      strokeWidth={isSplit ? 2.4 : 1.9}
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${panelCx} 210 L ${panelCx - 4.4} 201.5 L ${panelCx} 203.2 L ${panelCx + 4.4} 201.5 Z`}
                      fill={isFullNet || isSplit ? "#1d4ed8" : "var(--ink, #1e1b18)"}
                    />
                    <g>
                      <circle
                        r={3.1}
                        fill={isFullNet || isSplit ? "#3b82f6" : "#10b981"}
                        stroke="#ffffff"
                        strokeWidth={1}
                      />
                      <animateMotion
                        dur="2.2s"
                        begin={`${octIdx * 0.35}s`}
                        repeatCount="indefinite"
                        path={dropPath}
                      />
                    </g>

                    {/* Weight Sum Pill on Split Boundary Octets (e.g. 128+64 = 192) */}
                    {isSplit && (
                      <g transform={`translate(${panelCx}, 182)`}>
                        <rect
                          x={-56}
                          y={-10}
                          width={112}
                          height={20}
                          rx={6}
                          fill="#fef3c7"
                          stroke="#b45309"
                          strokeWidth={1.2}
                        />
                        <text
                          x={0}
                          y={3.5}
                          textAnchor="middle"
                          fill="#78350f"
                          fontSize={8.8}
                          fontWeight={800}
                          fontFamily="'DM Mono', monospace"
                        >
                          {s5Info.octetSums[octIdx]}
                        </text>
                      </g>
                    )}
                  </g>

                  {/* Aligned 3D Isometric Subnet Mask Octet Cuboid */}
                  <g
                    className="animate-cuboid-drop"
                    style={{ animationDelay: `${160 + octIdx * 80}ms` }}
                  >
                    <Press
                      label={`Subnet Mask Octet ${octIdx + 1}: ${maskVal} (${s5Info.octetSums[octIdx]}) — click for /${octetPreset}`}
                      onPress={() => handleSelectExplorerPrefix(octetPreset)}
                      data-hot={isSplit}
                      className={cuboidCls}
                    >
                      <g>
                        <Box
                          x={boxX}
                          y={boxY}
                          z={isSplit ? 7 : isFullNet ? 3 : 0}
                          w={S5_CUBOID_W}
                          d={S5_CUBOID_D}
                          h={S5_CUBOID_H}
                          r={9}
                          top={
                            <>
                              <rect
                                className="ik-detail"
                                x={4.5}
                                y={4.5}
                                width={S5_CUBOID_W - 9}
                                height={S5_CUBOID_D - 9}
                                rx={6}
                                opacity={0.55}
                              />
                              <text
                                x={S5_CUBOID_W / 2}
                                y={S5_CUBOID_D / 2 + 5.5}
                                textAnchor="middle"
                                fill="#111827"
                                fontSize={17}
                                fontWeight={800}
                                fontFamily="'Space Grotesk', sans-serif"
                              >
                                {maskVal}
                              </text>
                            </>
                          }
                        />
                      </g>
                    </Press>
                  </g>
                </g>
              );
            })}

            {/* 2. Live Animated Vertical CIDR Boundary Marker (/<prefix>) */}
            <g
              transform={`translate(${s5BoundaryX.toFixed(1)}, 0)`}
              style={{ transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)" }}
              pointerEvents="none"
            >
              <line
                x1={0}
                y1={56}
                x2={0}
                y2={172}
                stroke="#ef4444"
                strokeWidth={2.6}
                strokeDasharray="5 4"
                strokeLinecap="round"
              />
              <rect
                x={-22}
                y={36}
                width={44}
                height={21}
                rx={6}
                fill="#fc7b77"
                stroke="#1e1b18"
                strokeWidth={1.3}
              />
              <text
                x={0}
                y={50}
                textAnchor="middle"
                fill="#111111"
                fontSize={11.5}
                fontWeight={800}
                fontFamily="'DM Mono', monospace"
              >
                {`/${explorerPrefix}`}
              </text>
            </g>

            {/* 3. Bottom Address Breakdown Summary Strip (Outer translate wraps inner animate-card-slide!) */}
            <g transform={`translate(${S5_PANEL_START_X}, 314)`}>
              <g className="animate-card-slide">
                <rect
                  x={3}
                  y={4}
                  width={942}
                  height={62}
                  rx={8}
                  fill="#1e1b18"
                  opacity={0.14}
                />
                <rect
                  x={0}
                  y={0}
                  width={942}
                  height={62}
                  rx={8}
                  fill="#f6ebd1"
                  stroke="#1e1b18"
                  strokeWidth={1.6}
                />

                {[
                  {
                    label: explorerPrefix === 0 ? "DEFAULT ROUTE" : "NETWORK ID",
                    val: explorerPrefix === 0 ? "0.0.0.0/0" : s5Info.netIp,
                    tint: "#dbeafe",
                    accent: "#1d4ed8",
                  },
                  {
                    label: "USABLE HOST RANGE",
                    val: s5Info.usableRange,
                    tint: "#d1fae5",
                    accent: "#047857",
                  },
                  {
                    label: "BROADCAST ADDRESS",
                    val: s5Info.bcastIp,
                    tint: "#fee2e2",
                    accent: "#b91c1c",
                  },
                  {
                    label: "USABLE FORMULA",
                    val: s5Info.ruleSummary,
                    tint: "#e7bfd7",
                    accent: "#1e1b18",
                  },
                ].map((col, cIdx) => {
                  const cx = 12 + cIdx * 231;
                  return (
                    <g key={`s5-col-${cIdx}`} transform={`translate(${cx}, 9)`}>
                      <rect
                        x={0}
                        y={0}
                        width={220}
                        height={18}
                        rx={4}
                        fill={col.tint}
                        stroke="#1e1b18"
                        strokeWidth={0.9}
                      />
                      <text
                        x={110}
                        y={12.5}
                        textAnchor="middle"
                        fill={col.accent}
                        fontSize={8.5}
                        fontWeight={800}
                        letterSpacing="0.04em"
                        fontFamily="'Space Grotesk', sans-serif"
                      >
                        {col.label}
                      </text>
                      <text
                        x={110}
                        y={37}
                        textAnchor="middle"
                        fill="#111111"
                        fontSize={10.8}
                        fontWeight={800}
                        fontFamily="'DM Mono', monospace"
                      >
                        {col.val}
                      </text>
                    </g>
                  );
                })}
              </g>
            </g>
          </g>
        )}

        {stage < 4 && <Cursor at={L_DISC_TOP} phase={demo.phase} />}
      </g>
    </Plate>

    {stage === 5 && explorerReady && (
      <div className="cidr-screen-rail">
        <div
          key={`explorer-info-${explorerPrefix}`}
          className="stage-screen-card cidr-info-card"
          role="region"
          aria-label={`CIDR /${explorerPrefix} Subnet Mask Inspector`}
        >
          <div className="cidr-info-card__mask">
            <div className="cidr-info-card__mask-title">
              <b>CIDR /{s5Info.prefix}</b> · Mask {s5Info.maskStr}
            </div>
            <div className="cidr-info-card__mask-bin">
              {s5Info.maskBinDotted}
            </div>
          </div>

          <div className="cidr-info-card__body">
            <div className="cidr-bits-bar">
              <div className="cidr-bits-bar__labels">
                <span className="is-net">{s5Info.netBits} Net Bits (1s)</span>
                <span className="is-host">{s5Info.hostBits} Host Bits (0s)</span>
              </div>
              <div className="cidr-bits-bar__track">
                <div
                  className="cidr-bits-bar__net"
                  style={{ width: `${(s5Info.netBits / 32) * 100}%` }}
                />
                <div
                  className="cidr-bits-bar__host"
                  style={{ width: `${(s5Info.hostBits / 32) * 100}%` }}
                />
              </div>
            </div>

            <div className="cidr-info-card__stats">
              <div className="cidr-info-card__stat">
                <svg
                  className="cidr-info-card__icon"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="1.3" />
                  <path d="M4.5 5.5v4.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V5.5" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="1.3" />
                  <path d="M4.5 10v4.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V10" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.3" />
                  <path d="M4.5 14.5v4c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-4" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.3" />
                </svg>
                <div className="cidr-info-card__stat-text">
                  <div className="cidr-info-card__stat-label">
                    Total IP Addresses:
                  </div>
                  <div className="cidr-info-card__stat-val">
                    2<sup>{s5Info.hostBits}</sup> = {s5Info.totalStr}
                  </div>
                </div>
              </div>

              <div className="cidr-info-card__stat">
                <svg
                  className="cidr-info-card__icon"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="8.5" r="3.4" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="1.1" />
                  <path d="M3 19c0-3.1 2.7-5 6-5s6 1.9 6 5" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.1" strokeLinejoin="round" />
                  <circle cx="16.2" cy="9" r="2.8" fill="#f59e0b" stroke="#92400e" strokeWidth="1.1" />
                  <path d="M13 19c.2-2.6 2.2-4.2 4.6-4.2 2 0 3.7 1.3 3.9 4.2" fill="#d97706" stroke="#92400e" strokeWidth="1.1" strokeLinejoin="round" />
                </svg>
                <div className="cidr-info-card__stat-text">
                  <div className="cidr-info-card__stat-label">
                    Usable Host Addresses:
                  </div>
                  <div className="cidr-info-card__stat-val">
                    {s5Info.formulaStr}
                  </div>
                </div>
              </div>
            </div>

            <div className="cidr-info-card__range">
              <div className="cidr-info-card__range-title">
                Example Network Block:
              </div>
              <div className="cidr-info-card__range-val">
                {s5Info.netIp} – {s5Info.bcastIp}
              </div>
              <div className="cidr-info-card__range-sub">
                {s5Info.note}
              </div>
            </div>
          </div>
        </div>

        <div
          className="stage-screen-card cidr-screen-card"
          role="region"
          aria-label="CIDR prefix slider and presets"
        >
          <div className="cidr-screen-card__banner">PREFIX /0 – /32</div>
          <div className="cidr-slider-row">
            <input
              type="range"
              min={0}
              max={32}
              step={1}
              value={explorerPrefix}
              aria-label="CIDR prefix length from /0 to /32"
              className="cidr-slider"
              onChange={(e) => handleSelectExplorerPrefix(Number(e.target.value))}
            />
            <span className="cidr-slider-val">{`/${explorerPrefix}`}</span>
          </div>
          <div
            className="cidr-preset-grid"
            role="group"
            aria-label="Common CIDR prefix presets"
          >
            {CIDR_EXPLORER_PRESETS.map((p) => {
              const isActive = explorerPrefix === p;
              return (
                <button
                  key={`preset-${p}`}
                  type="button"
                  className={`cidr-screen-card__btn cidr-preset-btn${isActive ? " is-active" : ""}`}
                  aria-pressed={isActive}
                  onClick={() => handleSelectExplorerPrefix(p)}
                >
                  {`/${p}`}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    )}

    {stage === 4 && cidrSummaryReady && (
      <div className="cidr-screen-rail">
        <div
          key={`cidr-info-${cidrPrefixBits}`}
          className="stage-screen-card cidr-info-card"
          role="region"
          aria-label={`CIDR ${cidrProfile.suffix} network breakdown`}
        >
          <div className="cidr-info-card__mask">
            <div className="cidr-info-card__mask-title">
              <b>Subnet Mask :</b> {cidrProfile.subnetMask}
            </div>
            <div className="cidr-info-card__mask-bin">
              {cidrProfile.subnetMaskBin}
            </div>
          </div>

          <div className="cidr-info-card__body">
            <div className="cidr-info-card__bin">
              <div className="cidr-info-card__bin-title">
                Binary Representation:
              </div>
              <div className="cidr-info-card__bin-val">
                {cidrProfile.binaryRep}
              </div>
            </div>

            <div className="cidr-info-card__stats">
              <div className="cidr-info-card__stat">
                <svg
                  className="cidr-info-card__icon"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="1.3" />
                  <path d="M4.5 5.5v4.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V5.5" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="1.3" />
                  <path d="M4.5 10v4.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V10" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.3" />
                  <path d="M4.5 14.5v4c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-4" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="1.3" />
                </svg>
                <div className="cidr-info-card__stat-text">
                  <div className="cidr-info-card__stat-label">
                    Total IP Addresses:
                  </div>
                  <div className="cidr-info-card__stat-val">
                    2<sup>{cidrProfile.hostBitsExp}</sup> = {cidrProfile.totalIps}
                  </div>
                </div>
              </div>

              <div className="cidr-info-card__stat">
                <svg
                  className="cidr-info-card__icon"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="8.5" r="3.4" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="1.1" />
                  <path d="M3 19c0-3.1 2.7-5 6-5s6 1.9 6 5" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.1" strokeLinejoin="round" />
                  <circle cx="16.2" cy="9" r="2.8" fill="#f59e0b" stroke="#92400e" strokeWidth="1.1" />
                  <path d="M13 19c.2-2.6 2.2-4.2 4.6-4.2 2 0 3.7 1.3 3.9 4.2" fill="#d97706" stroke="#92400e" strokeWidth="1.1" strokeLinejoin="round" />
                </svg>
                <div className="cidr-info-card__stat-text">
                  <div className="cidr-info-card__stat-label">
                    Usable Host Addresses:
                  </div>
                  <div className="cidr-info-card__stat-val">
                    {cidrProfile.usableFormula}
                  </div>
                </div>
              </div>
            </div>

            <div className="cidr-info-card__range">
              <div className="cidr-info-card__range-title">
                Example Network Range:
              </div>
              <div className="cidr-info-card__range-val">
                {cidrProfile.rangeText}
              </div>
              <div className="cidr-info-card__range-sub">
                {cidrProfile.rangeSub}
              </div>
            </div>
          </div>
        </div>

        <div
          className="stage-screen-card cidr-screen-card"
          role="region"
          aria-label="CIDR prefix selector"
        >
          <div className="cidr-screen-card__banner">CIDR</div>
          <p className="cidr-screen-card__desc">
            network prefix + host identifier.
          </p>
          <div
            className="cidr-screen-card__btns"
            role="group"
            aria-label="CIDR prefix length"
          >
            {([24, 16, 8] as const).map((bits) => {
              const isActive = cidrPrefixBits === bits;
              const labelText = bits === 8 ? "/08" : `/${bits}`;
              return (
                <button
                  key={bits}
                  type="button"
                  className={`cidr-screen-card__btn${isActive ? " is-active" : ""}`}
                  aria-pressed={isActive}
                  onClick={() => handleSelectCidrPrefix(bits)}
                >
                  {labelText}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    )}
    </div>
  );
}