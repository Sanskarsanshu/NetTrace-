import { useEffect, useId, useState } from "react";
import {
  Box,
  Plate,
  Press,
  playSound,
  useDemoTap,
} from "react-isokit";
import {
  IpCidrPill,
  isoFromScreen,
  RealLaptopStation,
  RealPcRackStation,
  RealPhoneStation,
  RealPrinterStation,
  RealRouterStation,
  RealSwitchStation,
  type HighlightTone,
} from "@/components/ui/iso-hardware-stations";
import {
  IsoGridBackground,
  useInteractiveSvgCamera,
} from "@/lib/use-interactive-svg-camera";

export type CidrStage = 0 | 1 | 2;

const BIT_WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1] as const;
const SUBNET_MASK_PRESETS = [
  0, 8, 16, 24, 25, 26, 27, 28, 29, 30, 31, 32,
] as const;

function to8BitBinary(value: number): string {
  return Math.max(0, Math.min(255, value)).toString(2).padStart(8, "0");
}

function intToIp(n: number): string {
  return [
    (n >>> 24) & 255,
    (n >>> 16) & 255,
    (n >>> 8) & 255,
    n & 255,
  ].join(".");
}

function makeScreenViewBox(
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  aspect = 2.25,
  pad = 18,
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

interface SubnetMaskInfo {
  prefix: number;
  maskOctets: [number, number, number, number];
  maskStr: string;
  maskBinDotted: string;
  netBits: number;
  hostBits: number;
  totalStr: string;
  formulaStr: string;
  octetSums: [string, string, string, string];
  note: string;
}

function computeSubnetMaskInfo(prefix: number): SubnetMaskInfo {
  const p = Math.max(0, Math.min(32, Math.round(prefix)));
  const netBits = p;
  const hostBits = 32 - p;
  const maskInt = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0;
  const maskOctets: [number, number, number, number] = [
    (maskInt >>> 24) & 255,
    (maskInt >>> 16) & 255,
    (maskInt >>> 8) & 255,
    maskInt & 255,
  ];
  const maskStr = intToIp(maskInt);
  const maskBinDotted = maskOctets.map(to8BitBinary).join(".");
  const totalCount = 2 ** hostBits;
  const totalStr = totalCount.toLocaleString("en-US");

  let formulaStr: string;
  if (p === 32) {
    formulaStr = "1 Host Route (exact host)";
  } else if (p === 31) {
    formulaStr = "2 Usable (RFC 3021 P2P)";
  } else if (p === 0) {
    formulaStr = "All IPv4 (Default Route)";
  } else {
    formulaStr = `${totalStr} - 2 = ${(totalCount - 2).toLocaleString("en-US")}`;
  }

  const octetSums = maskOctets.map((val, octIdx) => {
    if (val === 255) return "All 1s = 255";
    if (val === 0) return "All 0s = 0";
    const startBit = octIdx * 8;
    const weights: number[] = [];
    for (let b = 0; b < 8; b++) {
      if (startBit + b < p) weights.push(BIT_WEIGHTS[b]!);
    }
    return `${weights.join("+")} = ${val}`;
  }) as [string, string, string, string];

  let note: string;
  if (p === 0) {
    note = "0.0.0.0/0 matches all IPs (Default Route to Internet)";
  } else if (p === 8) {
    note = "1st octet fixed (255.0.0.0) — massive Class A block";
  } else if (p === 16) {
    note = "First 2 octets fixed (255.255.0.0) — campus / Cloud VPC";
  } else if (p === 24) {
    note = "First 3 octets fixed (255.255.255.0) — standard LAN mask";
  } else if (p === 25) {
    note = "Borrows 1 bit (128) — splits /24 into two /25 subnets";
  } else if (p === 26) {
    note = "Borrows 2 bits (128+64=192) — 4 subnets × 62 hosts";
  } else if (p === 27) {
    note = "Borrows 3 bits (128+64+32=224) — 8 subnets × 30 hosts";
  } else if (p === 28) {
    note = "Borrows 4 bits (240) — 16 small subnets × 14 hosts";
  } else if (p === 29) {
    note = "Borrows 5 bits (248) — tiny 6-host routed links";
  } else if (p === 30) {
    note = "Borrows 6 bits (252) — classic 2-host P2P router link";
  } else if (p === 31) {
    note = "RFC 3021 P2P router link — no wasted broadcast IP";
  } else if (p === 32) {
    note = "Single exact host route (255.255.255.255)";
  } else {
    const splitOct = Math.min(3, Math.floor(p / 8));
    note = `Active bits in Octet ${splitOct + 1}: ${octetSums[splitOct]}`;
  }

  return {
    prefix: p,
    maskOctets,
    maskStr,
    maskBinDotted,
    netBits,
    hostBits,
    totalStr,
    formulaStr,
    octetSums,
    note,
  };
}

const PANEL_START_X = 0;
const PANEL_Y = 62;
const PANEL_W = 222;
const PANEL_H = 92;
const PANEL_STEP = 240;
const CUBOID_W = 58;
const CUBOID_D = 58;
const CUBOID_H = 15;
const CUBOID_SCREEN_Y = 244;

const CUBOID_LAYOUT = [0, 1, 2, 3].map((octIdx) => {
  const panelX = PANEL_START_X + octIdx * PANEL_STEP;
  const panelCx = panelX + PANEL_W / 2;
  const [isoCx, isoCy] = isoFromScreen(panelCx, CUBOID_SCREEN_Y);
  return {
    octIdx,
    panelX,
    panelCx,
    boxX: isoCx - CUBOID_W / 2,
    boxY: isoCy - CUBOID_D / 2,
  };
});

function computeBoundaryX(prefix: number): number {
  const clamped = Math.max(0, Math.min(32, prefix));
  if (clamped === 0) return PANEL_START_X + 6;
  if (clamped === 32) return PANEL_START_X + 3 * PANEL_STEP + PANEL_W - 6;
  const octIdx = Math.floor(clamped / 8);
  const bitInOct = clamped % 8;
  if (bitInOct === 0) {
    return PANEL_START_X + (octIdx - 1) * PANEL_STEP + PANEL_W + 9;
  }
  const panelX = PANEL_START_X + octIdx * PANEL_STEP;
  return panelX + 9 + bitInOct * 26 - 1.5;
}

// Stage 2 (Step 3): Bitwise AND Subnetting Helpers
const AND_START_X = 174;
const AND_PANEL_W = 192;
const AND_PANEL_STEP = 204;
const AND_MASK_PRESETS = [8, 16, 24, 25, 26] as const;

function computeAndBoundaryX(prefix: number): number {
  const clamped = Math.max(0, Math.min(32, prefix));
  if (clamped === 0) return AND_START_X + 6;
  if (clamped === 32) return AND_START_X + 3 * AND_PANEL_STEP + AND_PANEL_W - 6;
  const octIdx = Math.floor(clamped / 8);
  const bitInOct = clamped % 8;
  if (bitInOct === 0) {
    return AND_START_X + (octIdx - 1) * AND_PANEL_STEP + AND_PANEL_W + 6;
  }
  return AND_START_X + octIdx * AND_PANEL_STEP + 13 + bitInOct * 21 - 1.5;
}

function parseIpOctets(ip: string): [number, number, number, number] {
  const parts = ip.split(".").map((s) => Math.max(0, Math.min(255, parseInt(s, 10) || 0)));
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 0];
}

function computeBitwiseAnd(ip: string, prefix: number) {
  const p = Math.max(0, Math.min(32, Math.round(prefix)));
  const ipOctets = parseIpOctets(ip);
  const ipInt =
    ((ipOctets[0] << 24) |
      (ipOctets[1] << 16) |
      (ipOctets[2] << 8) |
      ipOctets[3]) >>>
    0;
  const maskInt = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0;
  const hostMaskInt = (~maskInt) >>> 0;
  const netInt = (ipInt & maskInt) >>> 0;
  const hostInt = (ipInt & hostMaskInt) >>> 0;
  const netOctets: [number, number, number, number] = [
    (netInt >>> 24) & 255,
    (netInt >>> 16) & 255,
    (netInt >>> 8) & 255,
    netInt & 255,
  ];
  const hostOctets: [number, number, number, number] = [
    (hostInt >>> 24) & 255,
    (hostInt >>> 16) & 255,
    (hostInt >>> 8) & 255,
    hostInt & 255,
  ];
  return {
    prefix: p,
    ipOctets,
    netOctets,
    hostOctets,
    netInt,
    hostInt,
    netStr: intToIp(netInt),
    netBinDotted: netOctets.map(to8BitBinary).join("."),
    hostBinDotted: hostOctets.map(to8BitBinary).join("."),
    hostStr: hostInt.toLocaleString("en-US"),
  };
}

function buildCurlyBracePath(
  x0: number,
  x1: number,
  yTop: number,
  yTip: number,
): string {
  const w = x1 - x0;
  const mid = (x0 + x1) / 2;
  const yMid = (yTop + yTip) / 2;
  const r = Math.min(10, Math.max(4, w * 0.08));
  return [
    `M ${x0} ${yTop}`,
    `Q ${x0} ${yMid} ${x0 + r} ${yMid}`,
    `L ${mid - r} ${yMid}`,
    `Q ${mid} ${yMid} ${mid} ${yTip}`,
    `Q ${mid} ${yMid} ${mid + r} ${yMid}`,
    `L ${x1 - r} ${yMid}`,
    `Q ${x1} ${yMid} ${x1} ${yTop}`,
  ].join(" ");
}

// Stage 1 (Step 2): Scenario ViewBoxes, Present Devices & Dynamic Trace Solver
type RouteScenarioId = 0 | 1 | 2;

const SCENARIO_VIEWBOXES: Record<RouteScenarioId, string> = {
  0: makeScreenViewBox(-660, 860, -345, 575, 2.05, 42),
  1: makeScreenViewBox(-1140, 1340, -380, 825, 2.05, 42),
  2: makeScreenViewBox(-1135, 1680, -380, 650, 2.05, 42),
};

const STAGE_VIEWBOXES: Record<CidrStage, string> = {
  0: makeScreenViewBox(-20, 1375, 34, 442, 2.25, 18),
  1: SCENARIO_VIEWBOXES[0],
  2: makeScreenViewBox(-18, 1360, 8, 554, 2.25, 16),
};

interface ScenarioNodeDef {
  id: string;
  label: string;
  title: string;
  ip: string;
  cidr: string;
  subnet: string;
  groupLabel: string;
  kind: "router" | "laptop" | "phone" | "printer" | "pc" | "ec2";
  sx: number;
  sy: number;
  pillOffset: [number, number];
  switchId: "sw1" | "sw2" | "wan";
  clipSuffix?: string;
}

const S0_NODES: readonly ScenarioNodeDef[] = [
  {
    id: "s0-router",
    label: "192.168.142.1 (Gateway)",
    title: "Default Gateway",
    ip: "192.168.142.1",
    cidr: "/24",
    subnet: "192.168.142.0/24",
    groupLabel: "LAN (192.168.142.0/24)",
    kind: "router",
    sx: 0,
    sy: -145,
    pillOffset: [0, -106],
    switchId: "sw1",
  },
  {
    id: "s0-lap1",
    label: "192.168.142.2 (Host-1 Laptop)",
    title: "Host - 1",
    ip: "192.168.142.2",
    cidr: "/24",
    subnet: "192.168.142.0/24",
    groupLabel: "LAN (192.168.142.0/24)",
    kind: "laptop",
    sx: 425,
    sy: -45,
    pillOffset: [0, 102],
    switchId: "sw1",
    clipSuffix: "s0-l1",
  },
  {
    id: "s0-phone",
    label: "192.168.142.3 (Host-3 Phone)",
    title: "Host - 3",
    ip: "192.168.142.3",
    cidr: "/24",
    subnet: "192.168.142.0/24",
    groupLabel: "LAN (192.168.142.0/24)",
    kind: "phone",
    sx: 425,
    sy: 290,
    pillOffset: [0, 96],
    switchId: "sw1",
  },
  {
    id: "s0-printer",
    label: "192.168.142.4 (Host-2 Printer)",
    title: "Host - 2",
    ip: "192.168.142.4",
    cidr: "/24",
    subnet: "192.168.142.0/24",
    groupLabel: "LAN (192.168.142.0/24)",
    kind: "printer",
    sx: 0,
    sy: 395,
    pillOffset: [0, 112],
    switchId: "sw1",
  },
  {
    id: "s0-lap2",
    label: "192.168.142.5 (Host-4 Laptop)",
    title: "Host - 4",
    ip: "192.168.142.5",
    cidr: "/24",
    subnet: "192.168.142.0/24",
    groupLabel: "LAN (192.168.142.0/24)",
    kind: "laptop",
    sx: -425,
    sy: 290,
    pillOffset: [0, 96],
    switchId: "sw1",
    clipSuffix: "s0-l2",
  },
  {
    id: "s0-pc",
    label: "192.168.142.6 (Host-5 PC)",
    title: "Host - 5",
    ip: "192.168.142.6",
    cidr: "/24",
    subnet: "192.168.142.0/24",
    groupLabel: "LAN (192.168.142.0/24)",
    kind: "pc",
    sx: -425,
    sy: -45,
    pillOffset: [0, 104],
    switchId: "sw1",
  },
];

const S1_NODES: readonly ScenarioNodeDef[] = [
  {
    id: "s1-l-phone",
    label: "192.168.142.3 (LAN1 Phone)",
    title: "Host - 3",
    ip: "192.168.142.3",
    cidr: "/24",
    subnet: "192.168.142.0/24",
    groupLabel: "LAN 1 (192.168.142.0/24)",
    kind: "phone",
    sx: -540,
    sy: -185,
    pillOffset: [0, -94],
    switchId: "sw1",
  },
  {
    id: "s1-l-pc",
    label: "192.168.142.6 (LAN1 PC)",
    title: "Host - 5",
    ip: "192.168.142.6",
    cidr: "/24",
    subnet: "192.168.142.0/24",
    groupLabel: "LAN 1 (192.168.142.0/24)",
    kind: "pc",
    sx: -930,
    sy: 15,
    pillOffset: [0, -98],
    switchId: "sw1",
  },
  {
    id: "s1-l-lap2",
    label: "192.168.142.5 (LAN1 Laptop)",
    title: "Host - 4",
    ip: "192.168.142.5",
    cidr: "/24",
    subnet: "192.168.142.0/24",
    groupLabel: "LAN 1 (192.168.142.0/24)",
    kind: "laptop",
    sx: -895,
    sy: 290,
    pillOffset: [0, 96],
    switchId: "sw1",
    clipSuffix: "s1-l2",
  },
  {
    id: "s1-l-printer",
    label: "192.168.142.4 (LAN1 Printer)",
    title: "Host - 2",
    ip: "192.168.142.4",
    cidr: "/24",
    subnet: "192.168.142.0/24",
    groupLabel: "LAN 1 (192.168.142.0/24)",
    kind: "printer",
    sx: -540,
    sy: 445,
    pillOffset: [0, 114],
    switchId: "sw1",
  },
  {
    id: "s1-l-lap1",
    label: "192.168.142.2 (LAN1 Laptop)",
    title: "Host - 1",
    ip: "192.168.142.2",
    cidr: "/24",
    subnet: "192.168.142.0/24",
    groupLabel: "LAN 1 (192.168.142.0/24)",
    kind: "laptop",
    sx: -185,
    sy: 290,
    pillOffset: [0, 96],
    switchId: "sw1",
    clipSuffix: "s1-l1",
  },
  {
    id: "s1-r-phone",
    label: "10.1.0.2 (LAN2 Phone)",
    title: "Host - 1",
    ip: "10.1.0.2",
    cidr: "/24",
    subnet: "10.1.0.0/24",
    groupLabel: "LAN 2 (10.1.0.0/24)",
    kind: "phone",
    sx: 540,
    sy: -185,
    pillOffset: [0, -94],
    switchId: "sw2",
  },
  {
    id: "s1-r-lap2",
    label: "10.1.0.6 (LAN2 Laptop)",
    title: "Host - 5",
    ip: "10.1.0.6",
    cidr: "/24",
    subnet: "10.1.0.0/24",
    groupLabel: "LAN 2 (10.1.0.0/24)",
    kind: "laptop",
    sx: 920,
    sy: -15,
    pillOffset: [0, 100],
    switchId: "sw2",
    clipSuffix: "s1-r2",
  },
  {
    id: "s1-r-term",
    label: "10.1.0.5 (LAN2 POS)",
    title: "Host - 4",
    ip: "10.1.0.5",
    cidr: "/24",
    subnet: "10.1.0.0/24",
    groupLabel: "LAN 2 (10.1.0.0/24)",
    kind: "printer",
    sx: 920,
    sy: 260,
    pillOffset: [0, 108],
    switchId: "sw2",
  },
  {
    id: "s1-r-printer",
    label: "10.1.0.4 (LAN2 Printer)",
    title: "Host - 3",
    ip: "10.1.0.4",
    cidr: "/24",
    subnet: "10.1.0.0/24",
    groupLabel: "LAN 2 (10.1.0.0/24)",
    kind: "printer",
    sx: 540,
    sy: 445,
    pillOffset: [0, 114],
    switchId: "sw2",
  },
  {
    id: "s1-r-lap1",
    label: "10.1.0.3 (LAN2 Laptop)",
    title: "Host - 2",
    ip: "10.1.0.3",
    cidr: "/24",
    subnet: "10.1.0.0/24",
    groupLabel: "LAN 2 (10.1.0.0/24)",
    kind: "laptop",
    sx: 185,
    sy: 290,
    pillOffset: [0, 96],
    switchId: "sw2",
    clipSuffix: "s1-r1",
  },
];

const S2_NODES: readonly ScenarioNodeDef[] = [
  ...S1_NODES.slice(0, 5).map((n) => ({
    ...n,
    id: `s2-${n.id.slice(3)}`,
    clipSuffix: n.clipSuffix ? `s2-${n.clipSuffix.slice(3)}` : undefined,
  })),
  {
    id: "s2-ec2",
    label: "3.4.5.2 (AWS EC2)",
    title: "AWS EC2",
    ip: "3.4.5.2",
    cidr: "/24",
    subnet: "3.4.5.0/24",
    groupLabel: "Remote Cloud (Internet)",
    kind: "ec2",
    sx: 1090,
    sy: 390,
    pillOffset: [0, 108],
    switchId: "wan",
  },
];

const SCENARIO_CONFIG: Record<
  RouteScenarioId,
  {
    treeLabel: string;
    nodes: readonly ScenarioNodeDef[];
    defaultSrc: string;
    defaultDst: string;
    switch1: [number, number];
    switch2?: [number, number];
    router?: [number, number];
  }
> = {
  0: {
    treeLabel: "1.Same Net .",
    nodes: S0_NODES,
    defaultSrc: "s0-lap2",
    defaultDst: "s0-lap1",
    switch1: [0, 120],
  },
  1: {
    treeLabel: "2.Diff LAN .",
    nodes: S1_NODES,
    defaultSrc: "s1-l-lap1",
    defaultDst: "s1-r-lap1",
    switch1: [-540, 115],
    switch2: [540, 115],
    router: [0, -105],
  },
  2: {
    treeLabel: "3.Internet .",
    nodes: S2_NODES,
    defaultSrc: "s2-l-lap1",
    defaultDst: "s2-ec2",
    switch1: [-540, 115],
    router: [0, -105],
  },
};

function buildSmoothRoutePath(
  pts: readonly [number, number][],
  maxRadius = 28,
): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0]![0]} ${pts[0]![1]}`;
  if (pts.length === 2) {
    return `M ${pts[0]![0]} ${pts[0]![1]} L ${pts[1]![0]} ${pts[1]![1]}`;
  }
  const cmds: string[] = [`M ${pts[0]![0].toFixed(1)} ${pts[0]![1].toFixed(1)}`];
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1]!;
    const curr = pts[i]!;
    const next = pts[i + 1]!;
    const dx1 = curr[0] - prev[0];
    const dy1 = curr[1] - prev[1];
    const len1 = Math.hypot(dx1, dy1) || 1;
    const dx2 = next[0] - curr[0];
    const dy2 = next[1] - curr[1];
    const len2 = Math.hypot(dx2, dy2) || 1;
    const r = Math.min(maxRadius, len1 * 0.34, len2 * 0.34);
    const ex = curr[0] - (dx1 / len1) * r;
    const ey = curr[1] - (dy1 / len1) * r;
    const lx = curr[0] + (dx2 / len2) * r;
    const ly = curr[1] + (dy2 / len2) * r;
    cmds.push(
      `L ${ex.toFixed(1)} ${ey.toFixed(1)} Q ${curr[0].toFixed(1)} ${curr[1].toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)}`,
    );
  }
  const last = pts[pts.length - 1]!;
  cmds.push(`L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`);
  return cmds.join(" ");
}

function makeSegmentChecker(pts: readonly [number, number][]) {
  const close = (a: [number, number], x: number, y: number) =>
    Math.hypot(a[0] - x, a[1] - y) < 2;
  return (x0: number, y0: number, x1: number, y1: number): boolean => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]!;
      const b = pts[i + 1]!;
      if (
        (close(a, x0, y0) && close(b, x1, y1)) ||
        (close(a, x1, y1) && close(b, x0, y0))
      ) {
        return true;
      }
    }
    return false;
  };
}

function computeActiveTrace(
  scenario: RouteScenarioId,
  src: ScenarioNodeDef,
  dst: ScenarioNodeDef,
) {
  const cfg = SCENARIO_CONFIG[scenario];
  const sw1 = cfg.switch1;
  const sw2 = cfg.switch2;
  const rtr = cfg.router;

  // Same-subnet local communication (Switch + ARP -> MAC, no router hop unless router itself is an endpoint)
  if (src.subnet === dst.subnet) {
    const pts: [number, number][] = [
      [src.sx, src.sy],
      sw1,
      [dst.sx, dst.sy],
    ];
    if (scenario === 1 && src.switchId === "sw2" && sw2) {
      pts[1] = sw2;
    }
    return {
      kind: "same" as const,
      tone: "emerald" as const,
      accent: "#059669",
      badgeText: `SAME NETWORK ✓ · ${src.ip} → ${dst.ip} via Switch (ARP → MAC)`,
      usesRouter: false,
      usesInternet: false,
      dur: "2.2s",
      points: pts,
      isSegmentActive: makeSegmentChecker(pts),
      outPath: buildSmoothRoutePath(pts, 28),
      backPath: buildSmoothRoutePath([...pts].reverse(), 28),
    };
  }

  // Different local LANs bridged via Shared Router (Scenario 1)
  if (scenario === 1 && rtr && sw2) {
    const srcSw = src.switchId === "sw1" ? sw1 : sw2;
    const dstSw = dst.switchId === "sw1" ? sw1 : sw2;
    const pts: [number, number][] = [
      [src.sx, src.sy],
      srcSw,
      rtr,
      dstSw,
      [dst.sx, dst.sy],
    ];
    return {
      kind: "local" as const,
      tone: "blue" as const,
      accent: "#2563eb",
      badgeText: `DIFFERENT LAN ⇄ · ${src.ip} → Router (192.168.142.1 ⇄ 10.1.0.1) → ${dst.ip}`,
      usesRouter: true,
      usesInternet: false,
      dur: "3.2s",
      points: pts,
      isSegmentActive: makeSegmentChecker(pts),
      outPath: buildSmoothRoutePath(pts, 28),
      backPath: buildSmoothRoutePath([...pts].reverse(), 28),
    };
  }

  // Cross-Internet path (Scenario 2: Host -> Switch -> Gateway 1.2.3.4 -> Router-P -> Router-Q -> AWS-Router -> EC2)
  const rtrPt = rtr ?? [0, -105];
  const wanPts: [number, number][] = [
    [src.sx, src.sy],
    sw1,
    rtrPt,
    [400, 125],
    [760, 125],
    [1090, 125],
    [dst.sx, dst.sy],
  ];
  const pts =
    src.switchId === "wan" ? [...wanPts].reverse() : wanPts;

  return {
    kind: "wan" as const,
    tone: "violet" as const,
    accent: "#7c3aed",
    badgeText: `INTERNET 🌐 · ${src.ip} → 1.2.3.4 → R-P (2.3.4.5) → R-Q (6.7.8.9) → EC2`,
    usesRouter: true,
    usesInternet: true,
    dur: "4.2s",
    points: pts,
    isSegmentActive: makeSegmentChecker(pts),
    outPath: buildSmoothRoutePath(pts, 28),
    backPath: buildSmoothRoutePath([...pts].reverse(), 28),
  };
}

interface NetworksHostsCidrDiagramProps {
  stage?: CidrStage;
}

export default function NetworksHostsCidrDiagram({
  stage = 0,
}: NetworksHostsCidrDiagramProps) {
  const [prefix, setPrefix] = useState<number>(24);
  const [routeScenario, setRouteScenario] = useState<RouteScenarioId>(0);
  const [srcId, setSrcId] = useState<string>("");
  const [dstId, setDstId] = useState<string>("");
  const [traceActive, setTraceActive] = useState<boolean>(true);
  const [traceSeq, setTraceSeq] = useState<number>(0);
  const [sceneSeq, setSceneSeq] = useState<number>(0);
  const [sceneBuilt, setSceneBuilt] = useState<boolean>(false);
  const [andTarget, setAndTarget] = useState<"src" | "dst">("src");
  const [andPrefix, setAndPrefix] = useState<number>(24);

  const activeViewBox =
    stage === 0
      ? STAGE_VIEWBOXES[0]
      : stage === 1
        ? SCENARIO_VIEWBOXES[routeScenario] ?? STAGE_VIEWBOXES[1]
        : STAGE_VIEWBOXES[2];

  const camera = useInteractiveSvgCamera(activeViewBox, {
    transitionDurationMs: 820,
  });

  const demo = useDemoTap(() => {}, { delay: 1400 });
  const maskInfo = computeSubnetMaskInfo(prefix);
  const boundaryX = computeBoundaryX(prefix);
  const clip = useId().replace(/:/g, "");

  const scenarioCfg = SCENARIO_CONFIG[routeScenario];
  const scenarioNodes = scenarioCfg.nodes;
  const srcNode = scenarioNodes.find((n) => n.id === srcId) ?? null;
  const dstNode =
    scenarioNodes.find((n) => n.id === dstId && n.id !== srcId) ?? null;

  const activeTrace =
    srcNode && dstNode
      ? computeActiveTrace(routeScenario, srcNode, dstNode)
      : null;
  const traceVisible = Boolean(traceActive && sceneBuilt && activeTrace);

  // Stage 2 (Step 3) Bitwise AND uses selected Source & Destination (with fallback if Step 2 left blank)
  const andSrcNode =
    srcNode ??
    scenarioNodes.find((n) => n.id === scenarioCfg.defaultSrc) ??
    scenarioNodes[0]!;
  const andDstNode =
    dstNode && dstNode.id !== andSrcNode.id
      ? dstNode
      : scenarioNodes.find(
          (n) => n.id === scenarioCfg.defaultDst && n.id !== andSrcNode.id,
        ) ??
        scenarioNodes.find((n) => n.id !== andSrcNode.id) ??
        scenarioNodes[1]!;

  const andMaskInfo = computeSubnetMaskInfo(andPrefix);
  const andBoundaryX = computeAndBoundaryX(andPrefix);
  const srcAnd = computeBitwiseAnd(andSrcNode.ip, andPrefix);
  const dstAnd = computeBitwiseAnd(andDstNode.ip, andPrefix);
  const isSameNetAnd = srcAnd.netInt === dstAnd.netInt;
  const isInternetPair =
    andSrcNode.switchId === "wan" || andDstNode.switchId === "wan";
  const andRouteKind: "same" | "diff-lan" | "internet" = isSameNetAnd
    ? "same"
    : isInternetPair
      ? "internet"
      : "diff-lan";
  const inspectedNode = andTarget === "src" ? andSrcNode : andDstNode;
  const inspectedAnd = andTarget === "src" ? srcAnd : dstAnd;

  useEffect(() => {
    if (stage === 1) {
      setRouteScenario(0);
      setSrcId("");
      setDstId("");
      setTraceActive(true);
      setTraceSeq((s) => s + 1);
      setSceneSeq((s) => s + 1);
      playSound("whoosh");
    } else if (stage === 2) {
      setAndTarget("src");
      setAndPrefix(24);
      playSound("whoosh");
    }
  }, [stage]);

  useEffect(() => {
    if (stage !== 1) return;
    setSceneBuilt(false);
    const delay =
      routeScenario === 0 ? 1500 : routeScenario === 1 ? 1560 : 1640;
    const timer = window.setTimeout(() => setSceneBuilt(true), delay);
    return () => window.clearTimeout(timer);
  }, [stage, routeScenario, sceneSeq]);

  const handleSelectPrefix = (next: number) => {
    demo.dismiss();
    const clamped = Math.max(0, Math.min(32, Math.round(next)));
    if (clamped === prefix) return;
    setPrefix(clamped);
    playSound("toggle");
  };

  const handleSelectScenario = (next: RouteScenarioId) => {
    demo.dismiss();
    setRouteScenario(next);
    setSrcId("");
    setDstId("");
    setTraceActive(true);
    setTraceSeq((s) => s + 1);
    setSceneSeq((s) => s + 1);
    playSound(next === 2 ? "process" : "toggle");
  };

  const handleSourceChange = (nextSrcId: string) => {
    demo.dismiss();
    setSrcId(nextSrcId);
    if (nextSrcId !== "" && nextSrcId === dstId) {
      setDstId("");
    }
    setTraceActive(true);
    setSceneBuilt(true);
    setTraceSeq((s) => s + 1);
    playSound("toggle");
  };

  const handleDestChange = (nextDstId: string) => {
    demo.dismiss();
    setDstId(nextDstId);
    if (nextDstId !== "" && nextDstId === srcId) {
      setSrcId("");
    }
    setTraceActive(true);
    setSceneBuilt(true);
    setTraceSeq((s) => s + 1);
    playSound("toggle");
  };

  const renderScenarioNode = (node: ScenarioNodeDef, fallDelayMs: number) => {
    const isSrc = Boolean(srcNode && node.id === srcNode.id);
    const isDst = Boolean(dstNode && node.id === dstNode.id);
    const role: "src" | "dst" | null = isSrc ? "src" : isDst ? "dst" : null;
    const tone: HighlightTone = isSrc
      ? "amber"
      : isDst
        ? (activeTrace?.tone ?? "emerald")
        : null;
    const badge = isSrc ? "SOURCE" : isDst ? "DEST" : undefined;
    const onSelectNode = () => {
      if (!srcNode) {
        handleSourceChange(node.id);
        return;
      }
      if (node.id === srcNode.id) return;
      handleDestChange(node.id);
    };

    const px = node.sx + node.pillOffset[0];
    const py = node.sy + node.pillOffset[1];

    return (
      <g
        key={node.id}
        className="route-node-fall"
        style={{ animationDelay: `${fallDelayMs}ms` }}
      >
        {node.kind === "router" && (
          <RealRouterStation
            sx={node.sx}
            sy={node.sy}
            title={node.title}
            ipLabel={node.ip}
            badge="LAN"
            highlightTone={tone}
            roleBadge={badge}
            onPress={onSelectNode}
          />
        )}
        {node.kind === "laptop" && (
          <RealLaptopStation
            sx={node.sx}
            sy={node.sy}
            title={node.title}
            ipLabel={node.ip}
            clipId={`${clip}-${node.clipSuffix ?? node.id}`}
            highlightTone={tone}
            roleBadge={badge}
            onPress={onSelectNode}
          />
        )}
        {node.kind === "phone" && (
          <RealPhoneStation
            sx={node.sx}
            sy={node.sy}
            title={node.title}
            ipLabel={node.ip}
            highlightTone={tone}
            roleBadge={badge}
            onPress={onSelectNode}
          />
        )}
        {node.kind === "printer" && (
          <RealPrinterStation
            sx={node.sx}
            sy={node.sy}
            title={node.title}
            ipLabel={node.ip}
            highlightTone={tone}
            roleBadge={badge}
            onPress={onSelectNode}
          />
        )}
        {(node.kind === "pc" || node.kind === "ec2") && (
          <RealPcRackStation
            sx={node.sx}
            sy={node.sy}
            title={node.title}
            ipLabel={node.ip}
            lcdTop={node.kind === "ec2" ? "AWS EC2" : node.title.toUpperCase()}
            lcdBot={node.ip}
            isAwsEc2={node.kind === "ec2"}
            highlightTone={tone}
            roleBadge={badge}
            onPress={onSelectNode}
          />
        )}
        <IpCidrPill
          sx={px}
          sy={py}
          ip={node.ip}
          cidr={node.cidr}
          role={role}
          onClick={onSelectNode}
        />
      </g>
    );
  };

  // Group active nodes for clean dropdown optgroups
  const groupedNodes = scenarioNodes.reduce<
    Array<{ label: string; items: ScenarioNodeDef[] }>
  >((acc, node) => {
    let grp = acc.find((g) => g.label === node.groupLabel);
    if (!grp) {
      grp = { label: node.groupLabel, items: [] };
      acc.push(grp);
    }
    grp.items.push(node);
    return acc;
  }, []);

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
        fig={`Step ${stage + 1} of 3`}
        name={
          stage === 0
            ? "1. Finding the Subnet Mask & Why We Need It"
            : stage === 1
              ? "2. Same Network vs Different Network vs Internet Routing"
              : "3. Bitwise AND (&) Subnetting: Comparing Network Portions"
        }
        viewBox={camera.viewBox}
        className="fig-dns-scene fig-security-key fig-firewall-rack fig-checkout-till"
        label={
          stage === 0
            ? `Subnet Mask finder for CIDR /${maskInfo.prefix} (${maskInfo.maskStr}) with 4 interactive 8-bit octet panels, 3D cuboids, and Q1 explanation.`
            : stage === 1
              ? srcNode && dstNode
                ? `Interactive multi-network routing lab comparing ${srcNode.ip} to ${dstNode.ip}.`
                : "Interactive multi-network routing lab: select Source and Destination devices to trace the route."
              : `Bitwise AND subnetting check for ${andSrcNode.ip} and ${andDstNode.ip} under /${andPrefix} (${andMaskInfo.maskStr}).`
        }
      >
        <IsoGridBackground viewBox={camera.viewBox} />
        <g ref={demo.ref}>
          {/* =================================================================
              STAGE 0 (STEP 1): FINDING THE SUBNET MASK (/0–/32) + Q1 CARD
             ================================================================= */}
          {stage === 0 && (
            <g key="stage-0-subnet-mask">
          {/* 1. Four Interactive 8-Bit Octet Panels (Weights 128..1 + Clickable Bit Tiles) */}
          {CUBOID_LAYOUT.map(({ octIdx, panelX, panelCx, boxX, boxY }) => {
            const maskVal = maskInfo.maskOctets[octIdx]!;
            const isFullNet = maskVal === 255;
            const isSplit = maskVal > 0 && maskVal < 255;
            const cuboidCls = isFullNet
              ? "octet-cuboid-0"
              : isSplit
                ? "octet-cuboid-3"
                : "octet-cuboid-1";
            const dropPath = `M ${panelCx} ${PANEL_Y + PANEL_H + 4} L ${panelCx} 200`;
            const octetPreset = (octIdx + 1) * 8;

            return (
              <g key={`mask-octet-${octIdx}`}>
                {/* Top Octet Panel (outer translate wraps inner animate-pill-pop) */}
                <g transform={`translate(${panelX}, ${PANEL_Y})`}>
                  <g
                    className="animate-pill-pop"
                    style={{ animationDelay: `${octIdx * 75}ms` }}
                  >
                    <rect
                      x={2.5}
                      y={3.5}
                      width={PANEL_W}
                      height={PANEL_H}
                      rx={8}
                      fill="#1e1b18"
                      opacity={0.14}
                    />
                    <rect
                      x={0}
                      y={0}
                      width={PANEL_W}
                      height={PANEL_H}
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
                      x={PANEL_W - 60}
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
                      x={PANEL_W - 35}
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
                      const isOne = globalBit < prefix;
                      const bx = 9 + bIdx * 26;
                      return (
                        <g
                          key={`mask-bit-${globalBit}`}
                          transform={`translate(${bx}, 27)`}
                          style={{ cursor: "pointer" }}
                          onClick={() => {
                            const nextP =
                              globalBit === 0 && prefix === 1
                                ? 0
                                : globalBit + 1;
                            handleSelectPrefix(nextP);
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
                    d={`M ${panelCx} 204 L ${panelCx - 4.4} 195.5 L ${panelCx} 197.2 L ${panelCx + 4.4} 195.5 Z`}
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

                  {isSplit && (
                    <g transform={`translate(${panelCx}, 178)`}>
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
                        {maskInfo.octetSums[octIdx]}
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
                    label={`Subnet Mask Octet ${octIdx + 1}: ${maskVal} (${maskInfo.octetSums[octIdx]}) — click for /${octetPreset}`}
                    onPress={() => handleSelectPrefix(octetPreset)}
                    data-hot={isSplit}
                    className={cuboidCls}
                  >
                    <g>
                      <Box
                        x={boxX}
                        y={boxY}
                        z={isSplit ? 7 : isFullNet ? 3 : 0}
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
            transform={`translate(${boundaryX.toFixed(1)}, 0)`}
            style={{ transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)" }}
            pointerEvents="none"
          >
            <line
              x1={0}
              y1={54}
              x2={0}
              y2={166}
              stroke="#ef4444"
              strokeWidth={2.6}
              strokeDasharray="5 4"
              strokeLinecap="round"
            />
            <rect
              x={-22}
              y={34}
              width={44}
              height={21}
              rx={6}
              fill="#fc7b77"
              stroke="#1e1b18"
              strokeWidth={1.3}
            />
            <text
              x={0}
              y={48}
              textAnchor="middle"
              fill="#111111"
              fontSize={11.5}
              fontWeight={800}
              fontFamily="'DM Mono', monospace"
            >
              {`/${prefix}`}
            </text>
          </g>

          {/* 3. Middle-Section Q1 + Answer Card (Outer translate wraps inner animate-card-slide!) */}
          <g transform="translate(0, 300)">
            <g
              className="animate-card-slide"
              style={{ animationDelay: "260ms" }}
            >
              {/* Tactile Dark Offset Shadow */}
              <rect
                x={3.5}
                y={4.5}
                width={942}
                height={124}
                rx={9}
                fill="#1e1b18"
                opacity={0.15}
              />
              {/* Warm-Cream Card Body */}
              <rect
                x={0}
                y={0}
                width={942}
                height={124}
                rx={9}
                fill="#f6ebd1"
                stroke="#1e1b18"
                strokeWidth={1.7}
              />

              {/* Lavender Question Banner */}
              <rect
                x={12}
                y={10}
                width={918}
                height={26}
                rx={5}
                fill="#e2d8f3"
                stroke="#1e1b18"
                strokeWidth={1.1}
              />
              <text
                x={24}
                y={27}
                fill="#1e1b18"
                fontSize={13}
                fontWeight={800}
                fontFamily="'Space Grotesk', sans-serif"
              >
                Q1. Why do we need a Subnet Mask in networking?
              </text>

              {/* Verbatim Answer Text with Key Networking Terms Highlighted */}
              <text
                x={18}
                y={55}
                fill="#1e1b18"
                fontSize={11.4}
                fontWeight={600}
                fontFamily="'Space Grotesk', sans-serif"
              >
                <tspan fontWeight={800}>Answer:</tspan>
                {" A Subnet Mask helps a computer identify the network portion and host portion of an IP address. It determines whether"}
              </text>
              <text
                x={18}
                y={73}
                fill="#1e1b18"
                fontSize={11.4}
                fontWeight={600}
                fontFamily="'Space Grotesk', sans-serif"
              >
                {"the destination device belongs to the "}
                <tspan fontWeight={800} fill="#047857">same network</tspan>
                {" or a "}
                <tspan fontWeight={800} fill="#b91c1c">different network</tspan>
                {". If the destination is in the same network, "}
                <tspan fontWeight={800} fill="#1d4ed8">ARP</tspan>
              </text>
              <text
                x={18}
                y={91}
                fill="#1e1b18"
                fontSize={11.4}
                fontWeight={600}
                fontFamily="'Space Grotesk', sans-serif"
              >
                <tspan fontWeight={800} fill="#1d4ed8">(Address Resolution Protocol)</tspan>
                {" is used to find the destination device's "}
                <tspan fontWeight={800} fill="#047857">MAC (Media Access Control)</tspan>
                {" address so that data can be"}
              </text>
              <text
                x={18}
                y={109}
                fill="#1e1b18"
                fontSize={11.4}
                fontWeight={600}
                fontFamily="'Space Grotesk', sans-serif"
              >
                {"delivered locally. If the destination is in a different network, the computer sends the data to the "}
                <tspan fontWeight={800} fill="#b91c1c">Default Gateway (Router)</tspan>
                {"."}
              </text>
            </g>
          </g>
            </g>
          )}

          {/* =================================================================
              STAGE 1 (STEP 2): 1. SAME NET · 2. DIFF LAN · 3. INTERNET
              Uses authentic Lesson 2 3D Star LAN + Shared Router + WAN hardware!
             ================================================================= */}
          {stage === 1 && (() => {
            const renderNetworkZone = (
              x: number,
              y: number,
              w: number,
              h: number,
              title: string,
              subtitle: string,
              color: string,
              fillTint: string,
              key: string,
              delayMs = 0,
            ) => (
              <g
                key={key}
                pointerEvents="none"
                className="route-zone-enter"
                style={{ animationDelay: `${delayMs}ms` }}
              >
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx={26}
                  fill={fillTint}
                  stroke={color}
                  strokeWidth={2.2}
                  strokeDasharray="8 6"
                  strokeOpacity={0.85}
                />
                <text
                  x={x + w / 2}
                  y={y - 14}
                  textAnchor="middle"
                  fill={color}
                  fontSize={22}
                  fontWeight={800}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  {title}
                  <tspan
                    dx={10}
                    fill="#64748b"
                    fontSize={14.5}
                    fontWeight={700}
                    fontFamily="'DM Mono', monospace"
                  >
                    {subtitle}
                  </tspan>
                </text>
              </g>
            );

            const renderLandingRing = (
              sx: number,
              sy: number,
              delayMs: number,
              isHeavy: boolean,
              color: string,
              key: string,
            ) => (
              <g
                key={key}
                transform={`translate(${sx}, ${sy + 14})`}
                pointerEvents="none"
              >
                <ellipse
                  cx={0}
                  cy={0}
                  rx={isHeavy ? 112 : 96}
                  ry={isHeavy ? 54 : 46}
                  fill="none"
                  stroke={color}
                  strokeWidth={isHeavy ? 3 : 2.2}
                  className={isHeavy ? "route-switch-ring" : "route-land-ring"}
                  style={{ animationDelay: `${delayMs}ms` }}
                />
              </g>
            );

            const renderRadialCable = (
              x0: number,
              y0: number,
              x1: number,
              y1: number,
              insetStart: number,
              insetEnd: number,
              bidir: boolean,
              key: string,
              connectDelayMs = 0,
            ) => {
              const dx = x1 - x0;
              const dy = y1 - y0;
              const len = Math.hypot(dx, dy) || 1;
              const ux = dx / len;
              const uy = dy / len;
              const sx = x0 + ux * insetStart;
              const sy = y0 + uy * insetStart;
              const ex = x1 - ux * insetEnd;
              const ey = y1 - uy * insetEnd;
              const deg = (Math.atan2(uy, ux) * 180) / Math.PI;
              const isSegActive = Boolean(
                traceVisible &&
                  activeTrace &&
                  activeTrace.isSegmentActive(x0, y0, x1, y1),
              );
              const segAccent = activeTrace?.accent ?? "#3b82f6";
              return (
                <g key={key}>
                  <g
                    className="route-cable-settle"
                    style={{ animationDelay: `${connectDelayMs + 160}ms` }}
                  >
                    <line
                      x1={sx}
                      y1={sy}
                      x2={ex}
                      y2={ey}
                      stroke={isSegActive ? "var(--ink, #1e1b18)" : "#64748b"}
                      strokeOpacity={isSegActive ? 0.92 : 0.56}
                      strokeWidth={isSegActive ? 3.6 : 2.3}
                      strokeDasharray={isSegActive ? undefined : "2 7"}
                      strokeLinecap="round"
                    />
                    {isSegActive ? (
                      <>
                        <circle cx={sx} cy={sy} r={7.2} fill={segAccent} fillOpacity={0.28} />
                        <circle
                          cx={sx}
                          cy={sy}
                          r={4.2}
                          fill={segAccent}
                          stroke="#ffffff"
                          strokeWidth={1.3}
                        />
                        <circle cx={ex} cy={ey} r={7.2} fill={segAccent} fillOpacity={0.28} />
                        <circle
                          cx={ex}
                          cy={ey}
                          r={4.2}
                          fill={segAccent}
                          stroke="#ffffff"
                          strokeWidth={1.3}
                        />
                      </>
                    ) : (
                      <>
                        <circle cx={sx} cy={sy} r={2.8} fill="#94a3b8" opacity={0.7} />
                        <circle cx={ex} cy={ey} r={2.8} fill="#94a3b8" opacity={0.7} />
                      </>
                    )}
                    {bidir && (
                      <>
                        <g
                          transform={`translate(${ex}, ${ey}) rotate(${deg})`}
                          opacity={isSegActive ? 1 : 0.48}
                        >
                          <path
                            d="M 0 0 L -11 -5.6 L -8.2 0 L -11 5.6 Z"
                            fill={isSegActive ? "var(--ink, #1e1b18)" : "#64748b"}
                          />
                        </g>
                        <g
                          transform={`translate(${sx}, ${sy}) rotate(${deg + 180})`}
                          opacity={isSegActive ? 1 : 0.48}
                        >
                          <path
                            d="M 0 0 L -11 -5.6 L -8.2 0 L -11 5.6 Z"
                            fill={isSegActive ? "var(--ink, #1e1b18)" : "#64748b"}
                          />
                        </g>
                      </>
                    )}
                  </g>
                  <line
                    x1={sx}
                    y1={sy}
                    x2={ex}
                    y2={ey}
                    pathLength={1000}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth={4}
                    strokeLinecap="round"
                    className="route-cable-shoot"
                    style={{ animationDelay: `${connectDelayMs}ms` }}
                    pointerEvents="none"
                  />
                </g>
              );
            };

            return (
              <g key={`stage-1-view-${routeScenario}-${sceneSeq}`}>
                {/* ---------------------------------------------------------------
                    LAYER 0: NETWORK BOUNDARY ZONES (UNDER CABLES & HARDWARE)
                   --------------------------------------------------------------- */}
                {routeScenario === 0 && (
                  <>
                    {renderNetworkZone(
                      -585,
                      -295,
                      1170,
                      845,
                      "Network : 1",
                      "192.168.142.0/24",
                      "#3b82f6",
                      "rgba(59, 130, 246, 0.03)",
                      "zone-s0-net1",
                      0,
                    )}
                  </>
                )}

                {routeScenario === 1 && (
                  <>
                    {renderNetworkZone(
                      -1090,
                      -325,
                      1068,
                      930,
                      "Network : 1",
                      "192.168.142.0/24",
                      "#3b82f6",
                      "rgba(59, 130, 246, 0.03)",
                      "zone-s1-net1",
                      0,
                    )}
                    {renderNetworkZone(
                      22,
                      -325,
                      1068,
                      930,
                      "Network : 2",
                      "10.1.0.0/24",
                      "#3b82f6",
                      "rgba(59, 130, 246, 0.03)",
                      "zone-s1-net2",
                      100,
                    )}
                  </>
                )}

                {routeScenario === 2 && (
                  <>
                    {renderNetworkZone(
                      -1090,
                      -325,
                      1068,
                      930,
                      "Network : 1",
                      "192.168.142.0/24",
                      "#3b82f6",
                      "rgba(59, 130, 246, 0.03)",
                      "zone-s2-net1",
                      0,
                    )}
                    {renderNetworkZone(
                      245,
                      -35,
                      670,
                      310,
                      "ISP Transit",
                      "Public Internet Hops",
                      "#d97706",
                      "rgba(217, 119, 6, 0.035)",
                      "zone-s2-isp",
                      140,
                    )}
                    {renderNetworkZone(
                      945,
                      -35,
                      310,
                      580,
                      "AWS Cloud",
                      "3.4.5.0/24",
                      "#7c3aed",
                      "rgba(124, 58, 237, 0.035)",
                      "zone-s2-aws",
                      260,
                    )}
                  </>
                )}

                {/* ---------------------------------------------------------------
                    LAYER 1: LANDING IMPACT RINGS & SHOOTING RADIAL CABLES
                   --------------------------------------------------------------- */}
                {routeScenario === 0 && (
                  <>
                    {S0_NODES.map((n, idx) =>
                      renderLandingRing(
                        n.sx,
                        n.sy,
                        70 + idx * 85 + 320,
                        false,
                        "#94a3b8",
                        `s0-ring-${n.id}`,
                      ),
                    )}
                    {renderLandingRing(
                      scenarioCfg.switch1[0],
                      scenarioCfg.switch1[1],
                      1100,
                      true,
                      "#3b82f6",
                      "s0-ring-sw1",
                    )}
                    {S0_NODES.map((n, idx) =>
                      renderRadialCable(
                        scenarioCfg.switch1[0],
                        scenarioCfg.switch1[1],
                        n.sx,
                        n.sy,
                        72,
                        82,
                        false,
                        `s0-wire-${n.id}`,
                        1060 + idx * 45,
                      ),
                    )}
                  </>
                )}

                {routeScenario === 1 && (
                  <>
                    {S1_NODES.map((n, idx) => {
                      const pair = idx % 5;
                      const fallDelay = (idx < 5 ? 70 : 110) + pair * 75;
                      return renderLandingRing(
                        n.sx,
                        n.sy,
                        fallDelay + 320,
                        false,
                        "#94a3b8",
                        `s1-ring-${n.id}`,
                      );
                    })}
                    {renderLandingRing(
                      scenarioCfg.switch1[0],
                      scenarioCfg.switch1[1],
                      960,
                      true,
                      "#3b82f6",
                      "s1-ring-sw1",
                    )}
                    {renderLandingRing(
                      scenarioCfg.switch2![0],
                      scenarioCfg.switch2![1],
                      1040,
                      true,
                      "#3b82f6",
                      "s1-ring-sw2",
                    )}
                    {renderLandingRing(
                      scenarioCfg.router![0],
                      scenarioCfg.router![1],
                      1200,
                      true,
                      "#2563eb",
                      "s1-ring-rtr",
                    )}
                    {/* Left LAN Radial Cables */}
                    {S1_NODES.slice(0, 5).map((n, idx) =>
                      renderRadialCable(
                        scenarioCfg.switch1[0],
                        scenarioCfg.switch1[1],
                        n.sx,
                        n.sy,
                        72,
                        84,
                        true,
                        `s1-lwire-${n.id}`,
                        980 + idx * 40,
                      ),
                    )}
                    {/* Right LAN Radial Cables */}
                    {S1_NODES.slice(5).map((n, idx) =>
                      renderRadialCable(
                        scenarioCfg.switch2![0],
                        scenarioCfg.switch2![1],
                        n.sx,
                        n.sy,
                        72,
                        84,
                        true,
                        `s1-rwire-${n.id}`,
                        1020 + idx * 40,
                      ),
                    )}
                    {/* Switch 1 <-> Shared Router <-> Switch 2 */}
                    {renderRadialCable(
                      scenarioCfg.switch1[0],
                      scenarioCfg.switch1[1],
                      scenarioCfg.router![0],
                      scenarioCfg.router![1],
                      84,
                      92,
                      true,
                      "s1-rtr-l",
                      1220,
                    )}
                    {renderRadialCable(
                      scenarioCfg.switch2![0],
                      scenarioCfg.switch2![1],
                      scenarioCfg.router![0],
                      scenarioCfg.router![1],
                      84,
                      92,
                      true,
                      "s1-rtr-r",
                      1270,
                    )}
                  </>
                )}

                {routeScenario === 2 && (
                  <>
                    {S2_NODES.map((n, idx) => {
                      const fallDelay = idx < 5 ? 70 + idx * 70 : 440;
                      return renderLandingRing(
                        n.sx,
                        n.sy,
                        fallDelay + 320,
                        false,
                        idx === 5 ? "#7c3aed" : "#94a3b8",
                        `s2-ring-${n.id}`,
                      );
                    })}
                    {renderLandingRing(
                      scenarioCfg.switch1[0],
                      scenarioCfg.switch1[1],
                      940,
                      true,
                      "#3b82f6",
                      "s2-ring-sw1",
                    )}
                    {renderLandingRing(0, -105, 1100, true, "#2563eb", "s2-ring-gw")}
                    {renderLandingRing(400, 125, 1220, true, "#d97706", "s2-ring-rp")}
                    {renderLandingRing(760, 125, 1340, true, "#d97706", "s2-ring-rq")}
                    {renderLandingRing(1090, 125, 1460, true, "#7c3aed", "s2-ring-aws")}
                    {/* Left LAN 1 Cables */}
                    {S2_NODES.slice(0, 5).map((n, idx) =>
                      renderRadialCable(
                        scenarioCfg.switch1[0],
                        scenarioCfg.switch1[1],
                        n.sx,
                        n.sy,
                        72,
                        84,
                        true,
                        `s2-lwire-${n.id}`,
                        920 + idx * 38,
                      ),
                    )}
                    {/* Switch 1 <-> Gateway Router */}
                    {renderRadialCable(
                      scenarioCfg.switch1[0],
                      scenarioCfg.switch1[1],
                      scenarioCfg.router![0],
                      scenarioCfg.router![1],
                      84,
                      92,
                      true,
                      "s2-rtr-l",
                      1100,
                    )}
                    {/* Gateway Router (1.2.3.4) -> Router-P -> Router-Q -> AWS-Router -> EC2 */}
                    {renderRadialCable(0, -105, 400, 125, 92, 92, true, "s2-wan-0", 1180)}
                    {renderRadialCable(400, 125, 760, 125, 92, 92, true, "s2-wan-1", 1260)}
                    {renderRadialCable(760, 125, 1090, 125, 92, 92, true, "s2-wan-2", 1340)}
                    {renderRadialCable(1090, 125, 1090, 390, 74, 86, true, "s2-wan-3", 1420)}
                  </>
                )}

                {/* ---------------------------------------------------------------
                    LAYER 2: LIVE ANIMATED PACKET TRACE (BELOW HARDWARE COMPONENTS)
                   --------------------------------------------------------------- */}
                {traceVisible && activeTrace && srcNode && dstNode && (
                  <g
                    key={`trace-anim-${routeScenario}-${srcNode.id}-${dstNode.id}-${traceSeq}`}
                    pointerEvents="none"
                  >
                    {/* 1. Pulsing Launch & Arrival Radar Rings on Floor */}
                    <g transform={`translate(${srcNode.sx}, ${srcNode.sy + 8})`}>
                      <ellipse
                        cx={0}
                        cy={0}
                        rx={116}
                        ry={56}
                        fill="none"
                        stroke="#ef4444"
                        strokeWidth={2.8}
                        className="route-endpoint-pulse"
                      />
                    </g>
                    <g transform={`translate(${dstNode.sx}, ${dstNode.sy + 8})`}>
                      <ellipse
                        cx={0}
                        cy={0}
                        rx={116}
                        ry={56}
                        fill="none"
                        stroke={activeTrace.accent}
                        strokeWidth={2.8}
                        className="route-endpoint-pulse is-delayed"
                      />
                    </g>

                    {/* 2. Soft Breathing Aura & One-Shot Sweep Active Core */}
                    <path
                      d={activeTrace.outPath}
                      fill="none"
                      stroke={activeTrace.accent}
                      strokeWidth={15}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="route-active-aura"
                    />
                    <path
                      d={activeTrace.outPath}
                      pathLength={1000}
                      fill="none"
                      stroke={activeTrace.accent}
                      strokeWidth={4.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="route-active-draw"
                    />

                    {/* 3. Continuous Marching Energy Stream along Active Path */}
                    <path
                      d={activeTrace.outPath}
                      fill="none"
                      stroke="#ffffff"
                      strokeOpacity={0.88}
                      strokeWidth={2.2}
                      strokeDasharray="9 15"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="route-energy-flow"
                    />

                    {/* 4. Mid-Segment Directional Chevrons Showing Source -> Dest Direction */}
                    {activeTrace.points.slice(0, -1).map((pt, idx) => {
                      const nxt = activeTrace.points[idx + 1]!;
                      const mx = (pt[0] + nxt[0]) / 2;
                      const my = (pt[1] + nxt[1]) / 2;
                      const deg =
                        (Math.atan2(nxt[1] - pt[1], nxt[0] - pt[0]) * 180) /
                        Math.PI;
                      return (
                        <g
                          key={`dir-arrow-${idx}`}
                          transform={`translate(${mx}, ${my}) rotate(${deg})`}
                        >
                          <path
                            d="M -6 -6 L 8 0 L -6 6 L -3 0 Z"
                            fill="#ffffff"
                            stroke={activeTrace.accent}
                            strokeWidth={1.8}
                            strokeLinejoin="round"
                          />
                        </g>
                      );
                    })}

                    {/* 5. Outbound Request Comet (Lead Orb + 2 Trailing Glow Dots) */}
                    <g>
                      <circle r={16} fill={activeTrace.accent} fillOpacity={0.3} />
                      <circle
                        r={8.4}
                        fill={activeTrace.accent}
                        stroke="#ffffff"
                        strokeWidth={2.3}
                      />
                      <circle cx={-2} cy={-2} r={2.2} fill="#ffffff" opacity={0.85} />
                      <animateMotion
                        dur={activeTrace.dur}
                        repeatCount="indefinite"
                        path={activeTrace.outPath}
                      />
                    </g>
                    <g opacity={0.72}>
                      <circle
                        r={5}
                        fill={activeTrace.accent}
                        stroke="#ffffff"
                        strokeWidth={1.4}
                      />
                      <animateMotion
                        dur={activeTrace.dur}
                        begin="0.09s"
                        repeatCount="indefinite"
                        path={activeTrace.outPath}
                      />
                    </g>
                    <g opacity={0.42}>
                      <circle r={3.4} fill={activeTrace.accent} />
                      <animateMotion
                        dur={activeTrace.dur}
                        begin="0.18s"
                        repeatCount="indefinite"
                        path={activeTrace.outPath}
                      />
                    </g>

                    {/* 6. Return ACK Comet (Emerald Lead Orb + Trail Dot) */}
                    <g>
                      <circle r={13} fill="#10b981" fillOpacity={0.28} />
                      <circle
                        r={6.8}
                        fill="#10b981"
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                      <animateMotion
                        dur={activeTrace.dur}
                        begin={`-${parseFloat(activeTrace.dur) / 2}s`}
                        repeatCount="indefinite"
                        path={activeTrace.backPath}
                      />
                    </g>
                    <g opacity={0.55}>
                      <circle r={3.6} fill="#10b981" />
                      <animateMotion
                        dur={activeTrace.dur}
                        begin={`-${parseFloat(activeTrace.dur) / 2 - 0.09}s`}
                        repeatCount="indefinite"
                        path={activeTrace.backPath}
                      />
                    </g>
                  </g>
                )}

                {/* ---------------------------------------------------------------
                    LAYER 3: HARDWARE COMPONENTS & LABELS (ABOVE CABLES & TRACE)
                   --------------------------------------------------------------- */}
                {routeScenario === 0 && (
                  <>
                    <g
                      className="route-switch-fall"
                      style={{ animationDelay: "720ms" }}
                    >
                      <RealSwitchStation
                        sx={scenarioCfg.switch1[0]}
                        sy={scenarioCfg.switch1[1]}
                        title="Switch"
                        ipLabel="/24 LAN"
                        highlightTone={
                          traceVisible && activeTrace?.kind === "same"
                            ? "emerald"
                            : null
                        }
                        roleBadge={
                          traceVisible && activeTrace?.kind === "same"
                            ? "ARP → MAC"
                            : undefined
                        }
                      />
                    </g>
                    {S0_NODES.map((n, idx) =>
                      renderScenarioNode(n, 70 + idx * 85),
                    )}
                  </>
                )}

                {routeScenario === 1 && (
                  <>
                    <g
                      className="route-switch-fall"
                      style={{ animationDelay: "580ms" }}
                    >
                      <RealSwitchStation
                        sx={scenarioCfg.switch1[0]}
                        sy={scenarioCfg.switch1[1]}
                        title="Switch"
                        ipLabel=".142.0/24"
                        highlightTone={
                          traceVisible && activeTrace && srcNode?.switchId === "sw1"
                            ? activeTrace.tone
                            : null
                        }
                      />
                    </g>
                    <g
                      className="route-switch-fall"
                      style={{ animationDelay: "660ms" }}
                    >
                      <RealSwitchStation
                        sx={scenarioCfg.switch2![0]}
                        sy={scenarioCfg.switch2![1]}
                        title="Switch"
                        ipLabel="10.1.0/24"
                        highlightTone={
                          traceVisible && activeTrace && dstNode?.switchId === "sw2"
                            ? activeTrace.tone
                            : null
                        }
                      />
                    </g>

                    {/* Central Shared Gateway Router + Dual Interface Pills */}
                    <g
                      className="route-switch-fall"
                      style={{ animationDelay: "820ms" }}
                    >
                      <RealRouterStation
                        sx={scenarioCfg.router![0]}
                        sy={scenarioCfg.router![1]}
                        title="Default Gateway"
                        ipLabel="Dual-LAN Router"
                        badge="LAN"
                        highlightTone={
                          traceVisible && activeTrace?.usesRouter
                            ? "blue"
                            : null
                        }
                        roleBadge={
                          traceVisible && activeTrace?.usesRouter
                            ? "GATEWAY"
                            : undefined
                        }
                      />
                    </g>
                    <g
                      className="route-node-fall"
                      style={{ animationDelay: "1000ms" }}
                    >
                      <IpCidrPill
                        sx={-215}
                        sy={-105}
                        ip="192.168.142.1 "
                        cidr="/24"
                      />
                      <IpCidrPill
                        sx={205}
                        sy={-105}
                        ip="10.1.0.1"
                        cidr="/24"
                      />
                    </g>

                    {S1_NODES.map((n, idx) => {
                      const pair = idx % 5;
                      const fallDelay = (idx < 5 ? 70 : 110) + pair * 75;
                      return renderScenarioNode(n, fallDelay);
                    })}

                    {/* Step-1 Style Surface Q&A Card Below Both Networks */}
                    <g transform="translate(-1090, 632)" pointerEvents="none">
                      <g
                        className="animate-card-slide"
                        style={{ animationDelay: "320ms" }}
                      >
                        <rect
                          x={6}
                          y={7}
                          width={1780}
                          height={162}
                          rx={14}
                          fill="#1e1b18"
                          opacity={0.15}
                        />
                        <rect
                          x={0}
                          y={0}
                          width={1780}
                          height={162}
                          rx={14}
                          fill="#f6ebd1"
                          stroke="#1e1b18"
                          strokeWidth={2.8}
                        />
                        <rect
                          x={20}
                          y={16}
                          width={1740}
                          height={44}
                          rx={8}
                          fill="#e2d8f3"
                          stroke="#1e1b18"
                          strokeWidth={1.8}
                        />
                        <text
                          x={38}
                          y={45}
                          fill="#1e1b18"
                          fontSize={22}
                          fontWeight={800}
                          fontFamily="'Space Grotesk', sans-serif"
                        >
                          Q. Can a router have multiple IP addresses?
                        </text>
                        <text
                          x={32}
                          y={98}
                          fill="#1e1b18"
                          fontSize={20}
                          fontWeight={600}
                          fontFamily="'Space Grotesk', sans-serif"
                        >
                          <tspan fontWeight={800}>Answer:</tspan>{" "}
                          <tspan fontWeight={800} fill="#047857">
                            Yes.
                          </tspan>
                          {" A router can have "}
                          <tspan fontWeight={800} fill="#1d4ed8">
                            multiple network interfaces
                          </tspan>
                          {", and each interface can have its own "}
                          <tspan fontWeight={800} fill="#b91c1c">
                            IP address
                          </tspan>
                          {"."}
                        </text>
                        <text
                          x={32}
                          y={134}
                          fill="#1e1b18"
                          fontSize={20}
                          fontWeight={600}
                          fontFamily="'Space Grotesk', sans-serif"
                        >
                          {"This allows the router to connect "}
                          <tspan fontWeight={800} fill="#b91c1c">
                            different networks
                          </tspan>
                          {" and "}
                          <tspan fontWeight={800} fill="#047857">
                            forward packets
                          </tspan>
                          {" between them."}
                        </text>
                      </g>
                    </g>
                  </>
                )}

                {routeScenario === 2 && (
                  <>
                    <g
                      className="route-switch-fall"
                      style={{ animationDelay: "560ms" }}
                    >
                      <RealSwitchStation
                        sx={scenarioCfg.switch1[0]}
                        sy={scenarioCfg.switch1[1]}
                        title="Switch"
                        ipLabel=".142.0/24"
                        highlightTone={
                          traceVisible && activeTrace ? activeTrace.tone : null
                        }
                      />
                    </g>
                    <g
                      className="route-switch-fall"
                      style={{ animationDelay: "720ms" }}
                    >
                      <RealRouterStation
                        sx={scenarioCfg.router![0]}
                        sy={scenarioCfg.router![1]}
                        title="Default Gateway"
                        ipLabel="1.2.3.4 Public"
                        badge="NAT"
                        highlightTone={
                          traceVisible && activeTrace?.usesInternet
                            ? "violet"
                            : null
                        }
                        roleBadge={
                          traceVisible && activeTrace?.usesInternet
                            ? "PUBLIC 1.2.3.4"
                            : undefined
                        }
                      />
                    </g>
                    <g
                      className="route-node-fall"
                      style={{ animationDelay: "920ms" }}
                    >
                      <IpCidrPill
                        sx={-215}
                        sy={-105}
                        ip="192.168.142.1 "
                        cidr="/24"
                      />
                    </g>
                    <g
                      className="route-switch-fall"
                      style={{ animationDelay: "840ms" }}
                    >
                      <RealRouterStation
                        sx={400}
                        sy={125}
                        title="Router - P"
                        ipLabel="2.3.4.5"
                        badge="ISP"
                        showWifi={false}
                        highlightTone={
                          traceVisible && activeTrace?.usesInternet
                            ? "violet"
                            : null
                        }
                        roleBadge="Next Hop"
                      />
                    </g>
                    <g
                      className="route-switch-fall"
                      style={{ animationDelay: "960ms" }}
                    >
                      <RealRouterStation
                        sx={760}
                        sy={125}
                        title="Router - Q"
                        ipLabel="6.7.8.9"
                        badge="ISP"
                        showWifi={false}
                        highlightTone={
                          traceVisible && activeTrace?.usesInternet
                            ? "violet"
                            : null
                        }
                        roleBadge="Next Hop"
                      />
                    </g>
                    <g
                      className="route-switch-fall"
                      style={{ animationDelay: "1080ms" }}
                    >
                      <RealRouterStation
                        sx={1090}
                        sy={125}
                        title="AWS - Router"
                        ipLabel="3.4.5.0"
                        badge="AWS"
                        showWifi={false}
                        highlightTone={
                          traceVisible && activeTrace?.usesInternet
                            ? "violet"
                            : null
                        }
                        roleBadge="Last Hop"
                      />
                    </g>
                    {S2_NODES.map((n, idx) =>
                      renderScenarioNode(n, idx < 5 ? 70 + idx * 70 : 440),
                    )}
                  </>
                )}
              </g>
            );
          })()}

          {/* =================================================================
              STAGE 2 (STEP 3): BITWISE AND (&) SUBNETTING OF SELECTED SRC & DST
             ================================================================= */}
          {stage === 2 && (() => {
            const netBraceStart = AND_START_X + 4;
            const netBraceEnd = Math.min(974, Math.max(netBraceStart + 18, andBoundaryX - 5));
            const hostBraceStart = Math.max(AND_START_X + 6, andBoundaryX + 5);
            const hostBraceEnd = AND_START_X + 3 * AND_PANEL_STEP + AND_PANEL_W - 4;
            const showNetBrace = andPrefix > 0 && netBraceEnd - netBraceStart > 28;
            const showHostBrace = andPrefix < 32 && hostBraceEnd - hostBraceStart > 28;

            const renderAndRow = (
              rowY: number,
              delayMs: number,
              labelTitle: string,
              labelSub: string,
              labelBg: string,
              labelStroke: string,
              values: [number, number, number, number],
              rowMode: "mask" | "ip" | "result",
            ) => (
              <g transform={`translate(0, ${rowY})`}>
                <g
                  className="animate-pill-pop"
                  style={{ animationDelay: `${delayMs}ms` }}
                >
                  {/* Left Row Label Card */}
                  <rect
                    x={2.5}
                    y={3}
                    width={160}
                    height={66}
                    rx={8}
                    fill="#1e1b18"
                    opacity={0.13}
                  />
                  <rect
                    x={0}
                    y={0}
                    width={160}
                    height={66}
                    rx={8}
                    fill={labelBg}
                    stroke={labelStroke}
                    strokeWidth={1.6}
                  />
                  <text
                    x={80}
                    y={27}
                    textAnchor="middle"
                    fill="#111111"
                    fontSize={13}
                    fontWeight={800}
                    fontFamily="'Space Grotesk', sans-serif"
                  >
                    {labelTitle}
                  </text>
                  <text
                    x={80}
                    y={46}
                    textAnchor="middle"
                    fill="#3f3f46"
                    fontSize={11.5}
                    fontWeight={700}
                    fontFamily="'DM Mono', monospace"
                  >
                    {labelSub}
                  </text>

                  {/* 4 Octet Panels */}
                  {[0, 1, 2, 3].map((octIdx) => {
                    const px = AND_START_X + octIdx * AND_PANEL_STEP;
                    const val = values[octIdx]!;
                    const octStartBit = octIdx * 8;
                    const octEndBit = octStartBit + 8;
                    const hasNetBits = andPrefix > octStartBit;
                    const hasHostBits = andPrefix < octEndBit;
                    const isPureHostOctet = !hasNetBits;
                    const isSplitOctet = hasNetBits && hasHostBits;
                    const panelFill = isPureHostOctet ? "#f2f8ea" : "#f6ebd1";
                    const panelStroke = isSplitOctet
                      ? "#1d4ed8"
                      : isPureHostOctet
                        ? "#15803d"
                        : "#1e1b18";

                    return (
                      <g key={`${rowMode}-oct-${octIdx}`} transform={`translate(${px}, 0)`}>
                        <rect
                          x={2}
                          y={3}
                          width={AND_PANEL_W}
                          height={66}
                          rx={8}
                          fill="#1e1b18"
                          opacity={0.12}
                        />
                        <rect
                          x={0}
                          y={0}
                          width={AND_PANEL_W}
                          height={66}
                          rx={8}
                          fill={panelFill}
                          stroke={panelStroke}
                          strokeWidth={isSplitOctet ? 1.8 : 1.4}
                        />
                        <text
                          x={AND_PANEL_W / 2}
                          y={13}
                          textAnchor="middle"
                          fill="#1e1b18"
                          fontSize={10.2}
                          fontWeight={800}
                          fontFamily="'Space Grotesk', sans-serif"
                        >
                          {`Octet ${octIdx + 1}`}
                        </text>

                        {BIT_WEIGHTS.map((_, bIdx) => {
                          const globalBit = octIdx * 8 + bIdx;
                          const isNetPos = globalBit < andPrefix;
                          const bitVal = (val >> (7 - bIdx)) & 1;
                          const bx = 13 + bIdx * 21;
                          const isNetOne = isNetPos && bitVal === 1;
                          const isNetZero = isNetPos && bitVal === 0;
                          const tileFill = isNetOne
                            ? "#3b82f6"
                            : isNetZero
                              ? "#f38b86"
                              : "#bbf7d0";
                          const tileStroke = isNetOne
                            ? "#1e3a8a"
                            : isNetZero
                              ? "#991b1b"
                              : "#15803d";
                          const tileText = isNetOne
                            ? "#ffffff"
                            : isNetZero
                              ? "#111111"
                              : "#14532d";

                          return (
                            <g key={`${rowMode}-bit-${globalBit}`} transform={`translate(${bx}, 19)`}>
                              <rect
                                x={0}
                                y={0}
                                width={19}
                                height={25}
                                rx={4}
                                fill={tileFill}
                                stroke={tileStroke}
                                strokeWidth={1.1}
                              />
                              <text
                                x={9.5}
                                y={16.5}
                                textAnchor="middle"
                                fill={tileText}
                                fontSize={11}
                                fontWeight={800}
                                fontFamily="'DM Mono', monospace"
                              >
                                {bitVal}
                              </text>
                            </g>
                          );
                        })}

                        <text
                          x={AND_PANEL_W / 2}
                          y={58}
                          textAnchor="middle"
                          fill="#111111"
                          fontSize={10.8}
                          fontWeight={800}
                          fontFamily="'DM Mono', monospace"
                        >
                          {`(${val})`}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </g>
            );

            return (
              <g key={`stage-2-and-${andTarget}-${andPrefix}-${andSrcNode.id}-${andDstNode.id}`}>
                {/* Row 1: Subnet Mask */}
                {renderAndRow(
                  22,
                  0,
                  "Subnet Mask",
                  `(/${andPrefix})`,
                  "#e3effd",
                  "#1d4ed8",
                  andMaskInfo.maskOctets,
                  "mask",
                )}

                {/* Row 2: Selected Source or Destination IP */}
                {renderAndRow(
                  98,
                  70,
                  andTarget === "src" ? "Source IP" : "Dest IP",
                  `(${inspectedNode.ip})`,
                  andTarget === "src" ? "#fde2df" : "#d1fae5",
                  andTarget === "src" ? "#b91c1c" : "#047857",
                  inspectedAnd.ipOctets,
                  "ip",
                )}

                {/* Operator Bar: Bitwise AND (&) matching Step 1 lavender */}
                <g transform="translate(0, 174)">
                  <g className="animate-pill-pop" style={{ animationDelay: "120ms" }}>
                    <rect
                      x={2}
                      y={2.5}
                      width={978}
                      height={30}
                      rx={7}
                      fill="#1e1b18"
                      opacity={0.12}
                    />
                    <rect
                      x={0}
                      y={0}
                      width={978}
                      height={30}
                      rx={7}
                      fill="#e2d8f3"
                      stroke="#1e1b18"
                      strokeWidth={1.5}
                    />
                    <text
                      x={489}
                      y={19.5}
                      textAnchor="middle"
                      fill="#1e1b18"
                      fontSize={13.5}
                      fontWeight={800}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      Bitwise AND  ( &amp; )
                    </text>
                    <text
                      x={960}
                      y={19}
                      textAnchor="end"
                      fill="#4c1d95"
                      fontSize={10}
                      fontWeight={700}
                      fontFamily="'DM Mono', monospace"
                    >
                      1 &amp; 1 = 1 · else 0
                    </text>
                  </g>
                </g>

                {/* Row 3: Bitwise AND Result (Network Portion) */}
                {renderAndRow(
                  214,
                  160,
                  "Result",
                  "(Network Portion)",
                  "#dff4d5",
                  "#15803d",
                  inspectedAnd.netOctets,
                  "result",
                )}

                {/* Live Animated Vertical CIDR Split Line across all 3 rows */}
                <g
                  transform={`translate(${andBoundaryX.toFixed(1)}, 0)`}
                  style={{ transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                  pointerEvents="none"
                >
                  <line
                    x1={0}
                    y1={16}
                    x2={0}
                    y2={286}
                    stroke="#dc2626"
                    strokeWidth={2.2}
                    strokeDasharray="6 4"
                  />
                  <rect
                    x={-21}
                    y={2}
                    width={42}
                    height={18}
                    rx={5}
                    fill="#fc7b77"
                    stroke="#1e1b18"
                    strokeWidth={1.3}
                  />
                  <text
                    x={0}
                    y={14.5}
                    textAnchor="middle"
                    fill="#111111"
                    fontSize={10.5}
                    fontWeight={800}
                    fontFamily="'DM Mono', monospace"
                  >
                    {`/${andPrefix}`}
                  </text>
                </g>

                {/* Row 4: Curly Braces + Network Portion & Host Portion Result Cards */}
                <g pointerEvents="none">
                  {showNetBrace && (
                    <path
                      d={buildCurlyBracePath(netBraceStart, netBraceEnd, 284, 301)}
                      fill="none"
                      stroke="#15803d"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {showHostBrace && (
                    <path
                      d={buildCurlyBracePath(hostBraceStart, hostBraceEnd, 284, 301)}
                      fill="none"
                      stroke="#57534e"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                </g>

                {/* Network Portion Result Box */}
                <g transform="translate(0, 306)">
                  <g className="animate-pill-pop" style={{ animationDelay: "210ms" }}>
                    <rect
                      x={2.5}
                      y={3}
                      width={668}
                      height={54}
                      rx={8}
                      fill="#1e1b18"
                      opacity={0.13}
                    />
                    <rect
                      x={0}
                      y={0}
                      width={668}
                      height={54}
                      rx={8}
                      fill="#dff4d5"
                      stroke="#15803d"
                      strokeWidth={1.8}
                    />
                    <circle
                      cx={32}
                      cy={27}
                      r={14}
                      fill="#16a34a"
                      stroke="#14532d"
                      strokeWidth={1.3}
                    />
                    <path
                      d="M 25.5 27.5 L 30 32 L 39 22.5"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={2.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <text
                      x={354}
                      y={23}
                      textAnchor="middle"
                      fill="#14532d"
                      fontSize={12.4}
                      fontWeight={800}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      {"Network Portion: "}
                      <tspan fontFamily="'DM Mono', monospace" fill="#111111">
                        {inspectedAnd.netBinDotted}
                      </tspan>
                    </text>
                    <text
                      x={354}
                      y={43}
                      textAnchor="middle"
                      fill="#111111"
                      fontSize={14}
                      fontWeight={800}
                      fontFamily="'DM Mono', monospace"
                    >
                      {`= ${inspectedAnd.netStr} (/${andPrefix})`}
                    </text>
                  </g>
                </g>

                {/* Host Portion Box */}
                <g transform="translate(682, 306)">
                  <g className="animate-pill-pop" style={{ animationDelay: "240ms" }}>
                    <rect
                      x={2.5}
                      y={3}
                      width={296}
                      height={54}
                      rx={8}
                      fill="#1e1b18"
                      opacity={0.13}
                    />
                    <rect
                      x={0}
                      y={0}
                      width={296}
                      height={54}
                      rx={8}
                      fill="#f6ebd1"
                      stroke="#1e1b18"
                      strokeWidth={1.5}
                    />
                    <text
                      x={148}
                      y={16.5}
                      textAnchor="middle"
                      fill="#1e1b18"
                      fontSize={10.5}
                      fontWeight={800}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      Host Portion:
                    </text>
                    <text
                      x={148}
                      y={32}
                      textAnchor="middle"
                      fill="#111111"
                      fontSize={9.4}
                      fontWeight={700}
                      fontFamily="'DM Mono', monospace"
                    >
                      {inspectedAnd.hostBinDotted}
                    </text>
                    <text
                      x={148}
                      y={47}
                      textAnchor="middle"
                      fill="#15803d"
                      fontSize={12}
                      fontWeight={800}
                      fontFamily="'DM Mono', monospace"
                    >
                      {`= ${inspectedAnd.hostStr}`}
                    </text>
                  </g>
                </g>

                {/* Visual Separator between Bitwise AND Derivation & Routing Comparison Card */}
                <g transform="translate(0, 374)" pointerEvents="none">
                  <line
                    x1={0}
                    y1={4}
                    x2={330}
                    y2={4}
                    stroke="#a8a093"
                    strokeWidth={1.4}
                    strokeDasharray="6 5"
                  />
                  <text
                    x={489}
                    y={8}
                    textAnchor="middle"
                    fill="#57534e"
                    fontSize={9.5}
                    fontWeight={800}
                    letterSpacing="0.12em"
                    fontFamily="'Space Grotesk', sans-serif"
                  >
                    NETWORK COMPARISON &amp; ROUTING THEORY
                  </text>
                  <line
                    x1={648}
                    y1={4}
                    x2={978}
                    y2={4}
                    stroke="#a8a093"
                    strokeWidth={1.4}
                    strokeDasharray="6 5"
                  />
                </g>

                {/* Separated Comparison + Theory Card with Changing Animated Border & Uiverse Wave Buttons */}
                <foreignObject x={0} y={392} width={978} height={158}>
                  <div className={`and-compare-shell is-${andRouteKind}`}>
                    <div className="and-compare-inner">
                      <div className="and-compare-top">
                        <button
                          type="button"
                          className={`and-uiverse-btn is-src${andTarget === "src" ? " is-active" : ""}`}
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={() => {
                            setAndTarget("src");
                            playSound("toggle");
                          }}
                        >
                          {`SRC ${andSrcNode.ip} → ${srcAnd.netStr}/${andPrefix}`}
                          <span></span>
                          <span></span>
                          <span></span>
                          <span></span>
                        </button>

                        <div className={`and-match-orb is-${andRouteKind}`}>
                          {isSameNetAnd ? "==" : "≠"}
                        </div>

                        <button
                          type="button"
                          className={`and-uiverse-btn is-dst is-${andRouteKind}${andTarget === "dst" ? " is-active" : ""}`}
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={() => {
                            setAndTarget("dst");
                            playSound("toggle");
                          }}
                        >
                          {`DST ${andDstNode.ip} → ${dstAnd.netStr}/${andPrefix}`}
                          <span></span>
                          <span></span>
                          <span></span>
                          <span></span>
                        </button>

                        <div className={`and-verdict-chip is-${andRouteKind}`}>
                          {andRouteKind === "same"
                            ? "✓ SAME NETWORK · Local (No Internet)"
                            : andRouteKind === "diff-lan"
                              ? "⇄ DIFF NETWORK · Common Default Gateway"
                              : "🌐 INTERNET · Public IP Multi-Hop"}
                        </div>
                      </div>

                      <div className="and-theory-box">
                        {andRouteKind === "same" && (
                          <>
                            <div className="and-hop-strip">
                              <span className="and-hop-chip is-src">{`Source (${andSrcNode.ip})`}</span>
                              <span className="and-hop-arrow">→</span>
                              <span className="and-hop-chip">Switch (ARP → MAC)</span>
                              <span className="and-hop-arrow">→</span>
                              <span className="and-hop-chip is-dst">{`Destination (${andDstNode.ip})`}</span>
                              <span className="and-hop-chip">No Internet Needed ✓</span>
                            </div>
                            <p className="and-theory-text">
                              <b>Same Network ({`${srcAnd.netStr}/${andPrefix} == ${dstAnd.netStr}/${andPrefix}`}):</b>{" "}
                              Because both Network Portions match, Source and Destination sit inside the same local subnet — they <b>do not need the Internet</b> to communicate. Data goes directly through the local <b>Switch</b> using <b>ARP (MAC address)</b> resolution.
                            </p>
                          </>
                        )}

                        {andRouteKind === "diff-lan" && (
                          <>
                            <div className="and-hop-strip">
                              <span className="and-hop-chip is-src">{`Source (${andSrcNode.ip})`}</span>
                              <span className="and-hop-arrow">→</span>
                              <span className="and-hop-chip">LAN 1 Switch</span>
                              <span className="and-hop-arrow">→</span>
                              <span className="and-hop-chip is-gw">Default Gateway (Router)</span>
                              <span className="and-hop-arrow">→</span>
                              <span className="and-hop-chip">LAN 2 Switch</span>
                              <span className="and-hop-arrow">→</span>
                              <span className="and-hop-chip is-dst">{`Destination (${andDstNode.ip})`}</span>
                            </div>
                            <p className="and-theory-text">
                              <b>Different Networks with Common Default Gateway ({`${srcAnd.netStr}/${andPrefix} ≠ ${dstAnd.netStr}/${andPrefix}`}):</b>{" "}
                              Since their Network IDs differ, data first travels from <b>Source → its Switch → the Common Default Gateway (Router)</b>, which switches between the two local networks and forwards the packet from the <b>Default Gateway → Destination Switch → Destination</b> (still without needing the Internet).
                            </p>
                          </>
                        )}

                        {andRouteKind === "internet" && (
                          <>
                            <div className="and-hop-strip">
                              <span className="and-hop-chip is-src">{`Source (${andSrcNode.ip})`}</span>
                              <span className="and-hop-arrow">→</span>
                              <span className="and-hop-chip is-gw">Default Gateway (Public IP 1.2.3.4)</span>
                              <span className="and-hop-arrow">→</span>
                              <span className="and-hop-chip is-wan">R-P (2.3.4.5) → R-Q (6.7.8.9) → AWS-Router</span>
                              <span className="and-hop-arrow">→</span>
                              <span className="and-hop-chip is-dst">{`Destination (${andDstNode.ip})`}</span>
                            </div>
                            <p className="and-theory-text">
                              <b>Destination on the Internet ({`${srcAnd.netStr}/${andPrefix} ≠ ${dstAnd.netStr}/${andPrefix}`}):</b>{" "}
                              Data first transfers from <b>Source → Default Gateway</b>. Then the <b>Default Gateway uses its Public IP (1.2.3.4)</b> to communicate with other ISP routers across the Internet and reaches the remote <b>Destination using multiple hops</b>.
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </foreignObject>
              </g>
            );
          })()}
        </g>
      </Plate>

      {/* =================================================================
          SCREEN-PINNED RIGHT RAIL FOR STAGE 0 (FINDING THE SUBNET MASK)
         ================================================================= */}
      {stage === 0 && (
        <div className="cidr-screen-rail">
          <div
            key={`mask-info-${prefix}`}
            className="stage-screen-card cidr-info-card"
            role="region"
            aria-label={`Subnet Mask for CIDR /${prefix}`}
          >
            <div className="cidr-info-card__mask">
              <div className="cidr-info-card__mask-title">
                <b>Subnet Mask · /{maskInfo.prefix}</b> → {maskInfo.maskStr}
              </div>
              <div className="cidr-info-card__mask-bin">
                {maskInfo.maskBinDotted}
              </div>
            </div>

            <div className="cidr-info-card__body">
              <div className="cidr-bits-bar">
                <div className="cidr-bits-bar__labels">
                  <span className="is-net">{maskInfo.netBits} Net Bits (1s)</span>
                  <span className="is-host">{maskInfo.hostBits} Host Bits (0s)</span>
                </div>
                <div className="cidr-bits-bar__track">
                  <div
                    className="cidr-bits-bar__net"
                    style={{ width: `${(maskInfo.netBits / 32) * 100}%` }}
                  />
                  <div
                    className="cidr-bits-bar__host"
                    style={{ width: `${(maskInfo.hostBits / 32) * 100}%` }}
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
                      Total IPs (2<sup>{maskInfo.hostBits}</sup>):
                    </div>
                    <div className="cidr-info-card__stat-val">
                      {maskInfo.totalStr}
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
                      Usable Host Capacity:
                    </div>
                    <div className="cidr-info-card__stat-val">
                      {maskInfo.formulaStr}
                    </div>
                  </div>
                </div>
              </div>

              <div className="cidr-info-card__range">
                <div className="cidr-info-card__range-title">
                  Mask Decision Rule:
                </div>
                <div className="cidr-info-card__range-val">
                  Same Net → ARP (MAC) · Diff → Gateway
                </div>
                <div className="cidr-info-card__range-sub">
                  {maskInfo.note}
                </div>
              </div>
            </div>
          </div>

          <div
            className="stage-screen-card cidr-screen-card"
            role="region"
            aria-label="Subnet Mask CIDR slider and presets"
          >
            <div className="cidr-screen-card__banner">SUBNET MASK /0 – /32</div>
            <div className="cidr-slider-row">
              <input
                type="range"
                min={0}
                max={32}
                step={1}
                value={prefix}
                aria-label="CIDR prefix length from /0 to /32"
                className="cidr-slider"
                onChange={(e) => handleSelectPrefix(Number(e.target.value))}
              />
              <span className="cidr-slider-val">{`/${prefix}`}</span>
            </div>
            <div
              className="cidr-preset-grid"
              role="group"
              aria-label="Common Subnet Mask presets"
            >
              {SUBNET_MASK_PRESETS.map((p) => {
                const isActive = prefix === p;
                return (
                  <button
                    key={`mask-preset-${p}`}
                    type="button"
                    className={`cidr-screen-card__btn cidr-preset-btn${isActive ? " is-active" : ""}`}
                    aria-pressed={isActive}
                    onClick={() => handleSelectPrefix(p)}
                  >
                    {`/${p}`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          TOP-RIGHT BRANCHED "ROUTE SCENARIOS" TREE + BOTTOM-RIGHT PICKER CARD
         ================================================================= */}
      {stage === 1 && (
        <>
          {/* Top-Right Branched Scenario Tree (matches mockups!) */}
          <div
            className="stage-screen-card route-tree-card"
            role="region"
            aria-label="Route scenario view selector"
          >
            <div className="route-tree-head">ROUTE SCENARIOS</div>
            <div className="route-tree-body">
              <svg
                className="route-tree-svg"
                viewBox="0 0 22 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M 4 0 L 4 84 Q 4 86 7 86 L 20 86 M 4 14 Q 4 16 7 16 L 20 16 M 4 49 Q 4 51 7 51 L 20 51"
                  fill="none"
                  stroke="#1e1b18"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M 15 12 L 21 16 L 15 20 Z" fill="#1e1b18" />
                <path d="M 15 47 L 21 51 L 15 55 Z" fill="#1e1b18" />
                <path d="M 15 82 L 21 86 L 15 90 Z" fill="#1e1b18" />
              </svg>
              <div className="route-tree-list">
                {([0, 1, 2] as const).map((id) => {
                  const active = routeScenario === id;
                  return (
                    <button
                      key={`tree-sc-${id}`}
                      type="button"
                      className={`route-tree-btn${active ? " is-active" : ""}`}
                      onClick={() => handleSelectScenario(id)}
                    >
                      {SCENARIO_CONFIG[id].treeLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom-Right Dynamic Source / Destination Dropdowns */}
          <div className="route-picker-rail">
            {traceVisible && activeTrace && srcNode && dstNode && (
              <div
                key={`pill-${routeScenario}-${srcNode.id}-${dstNode.id}-${traceSeq}-${sceneSeq}`}
                className={`stage-screen-card route-trace-pill route-trace-pill-anim is-${activeTrace.kind}`}
              >
                {activeTrace.badgeText}
              </div>
            )}

            <div
              className="stage-screen-card route-picker-card"
              role="region"
              aria-label="Select Source and Destination hosts"
            >
              <label className="route-select-row is-src">
                <span className="route-select-tag">Source</span>
                <select
                  aria-label="Select Source device"
                  className="route-select-input"
                  value={srcId}
                  onChange={(e) => handleSourceChange(e.target.value)}
                >
                  <option value="" disabled>
                    Select source...
                  </option>
                  {groupedNodes.map((grp) => (
                    <optgroup key={`src-grp-${grp.label}`} label={grp.label}>
                      {grp.items.map((item) => (
                        <option key={`src-${item.id}`} value={item.id}>
                          {item.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <span className="route-select-chevron" aria-hidden="true">
                  v
                </span>
              </label>

              <label className="route-select-row is-dst">
                <span className="route-select-tag">Destination</span>
                <select
                  aria-label="Select Destination device"
                  className="route-select-input"
                  value={dstId}
                  onChange={(e) => handleDestChange(e.target.value)}
                >
                  <option value="" disabled>
                    Select destination...
                  </option>
                  {groupedNodes.map((grp) => (
                    <optgroup key={`dst-grp-${grp.label}`} label={grp.label}>
                      {grp.items.map((item) => (
                        <option
                          key={`dst-${item.id}`}
                          value={item.id}
                          disabled={Boolean(srcId) && item.id === srcId}
                        >
                          {item.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <span className="route-select-chevron" aria-hidden="true">
                  v
                </span>
              </label>
            </div>
          </div>
        </>
      )}

      {/* =================================================================
          SCREEN-PINNED RIGHT RAIL FOR STAGE 2 (BITWISE AND SUBNETTING CHECK)
         ================================================================= */}
      {stage === 2 && (
        <div className="cidr-screen-rail">
          <div
            className="stage-screen-card cidr-screen-card"
            role="region"
            aria-label="Inspect Source or Destination Bitwise AND"
          >
            <div className="and-toggle-grid">
              <button
                type="button"
                className={`and-toggle-btn is-src${andTarget === "src" ? " is-active" : ""}`}
                onClick={() => {
                  setAndTarget("src");
                  playSound("toggle");
                }}
              >
                Source IP
              </button>
              <button
                type="button"
                className={`and-toggle-btn is-dst${andTarget === "dst" ? " is-active" : ""}`}
                onClick={() => {
                  setAndTarget("dst");
                  playSound("toggle");
                }}
              >
                Dest IP
              </button>
            </div>

            <div className="and-select-stack">
              <label className="route-select-row is-src">
                <span className="route-select-tag">Source</span>
                <select
                  aria-label="Step 3 Source IP"
                  className="route-select-input"
                  value={andSrcNode.id}
                  onChange={(e) => {
                    handleSourceChange(e.target.value);
                    setAndTarget("src");
                  }}
                >
                  {groupedNodes.map((grp) => (
                    <optgroup key={`and-src-${grp.label}`} label={grp.label}>
                      {grp.items.map((item) => (
                        <option key={`and-src-opt-${item.id}`} value={item.id}>
                          {item.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <span className="route-select-chevron" aria-hidden="true">
                  v
                </span>
              </label>

              <label className="route-select-row is-dst">
                <span className="route-select-tag">Dest</span>
                <select
                  aria-label="Step 3 Destination IP"
                  className="route-select-input"
                  value={andDstNode.id}
                  onChange={(e) => {
                    handleDestChange(e.target.value);
                    setAndTarget("dst");
                  }}
                >
                  {groupedNodes.map((grp) => (
                    <optgroup key={`and-dst-${grp.label}`} label={grp.label}>
                      {grp.items.map((item) => (
                        <option
                          key={`and-dst-opt-${item.id}`}
                          value={item.id}
                          disabled={item.id === andSrcNode.id}
                        >
                          {item.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <span className="route-select-chevron" aria-hidden="true">
                  v
                </span>
              </label>
            </div>

            <div className="and-mask-grid" role="group" aria-label="Mask presets">
              {AND_MASK_PRESETS.map((p) => {
                const active = andPrefix === p;
                return (
                  <button
                    key={`and-mask-${p}`}
                    type="button"
                    className={`cidr-screen-card__btn cidr-preset-btn${active ? " is-active" : ""}`}
                    aria-pressed={active}
                    onClick={() => {
                      setAndPrefix(p);
                      playSound("toggle");
                    }}
                  >
                    {`/${p}`}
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
