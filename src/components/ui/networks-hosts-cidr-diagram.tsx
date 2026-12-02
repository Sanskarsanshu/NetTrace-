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

export type CidrStage = 0 | 1 | 2 | 3 | 4 | 5 | 6;

function to8BitBinary(value: number): string {
  return Math.max(0, Math.min(255, value)).toString(2).padStart(8, "0");
}

function makeScreenViewBox(
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  aspect = 2.15,
  pad = 36,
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

/* ============================================================================
   DATA TABLES FROM CURRICULUM: HOSTS, DORA, CIDR PREFIXES, CLOUD SUBNETS
   ============================================================================ */
export const NETWORK_HOSTS = [
  {
    id: "router",
    role: "Router LAN",
    name: "Wi-Fi Router",
    ip: "192.168.1.1",
    lastOctet: 1,
  },
  {
    id: "phone",
    role: "Host #1",
    name: "Smartphone",
    ip: "192.168.1.2",
    lastOctet: 2,
  },
  {
    id: "tablet",
    role: "Host #2",
    name: "Tablet",
    ip: "192.168.1.3",
    lastOctet: 3,
  },
  {
    id: "laptop",
    role: "Host #3",
    name: "Laptop",
    ip: "192.168.1.4",
    lastOctet: 4,
  },
  {
    id: "printer",
    role: "Host #4",
    name: "Printer",
    ip: "192.168.1.5",
    lastOctet: 5,
  },
] as const;

export type DoraPhase = 0 | 1 | 2 | 3;

export const DORA_STEPS = [
  {
    letter: "D",
    name: "Discover",
    dir: "out" as const,
    color: "#f59e0b",
    bg: "#fef3c7",
    border: "#d97706",
    msg: "DHCPDISCOVER → Who has an IP?",
    detail: "Smartphone searches for an available DHCP server",
  },
  {
    letter: "O",
    name: "Offer",
    dir: "in" as const,
    color: "#0284c7",
    bg: "#e0f2fe",
    border: "#0284c7",
    msg: "DHCPOFFER ← Try 192.168.1.2/24",
    detail: "Router DHCP server offers an available IP address",
  },
  {
    letter: "R",
    name: "Request",
    dir: "out" as const,
    color: "#7c3aed",
    bg: "#ede9fe",
    border: "#7c3aed",
    msg: "DHCPREQUEST → I'll take 192.168.1.2",
    detail: "Smartphone requests the offered IP address",
  },
  {
    letter: "A",
    name: "Acknowledge",
    dir: "in" as const,
    color: "#10b981",
    bg: "#d1fae5",
    border: "#059669",
    msg: "DHCPACK ← Lease Confirmed!",
    detail: "DHCP server confirms IP, Mask, Gateway & DNS",
  },
] as const;

export interface CidrPrefixEntry {
  prefix: number;
  cidr: string;
  mask: string;
  maskOctets: [number, number, number, number];
  netBits: number;
  hostBits: number;
  totalStr: string;
  usableStr: string;
  note: string;
}

export const CIDR_PREFIX_TABLE: readonly CidrPrefixEntry[] = [
  {
    prefix: 0,
    cidr: "/0",
    mask: "0.0.0.0",
    maskOctets: [0, 0, 0, 0],
    netBits: 0,
    hostBits: 32,
    totalStr: "4,294,967,296",
    usableStr: "Default Route (0.0.0.0/0)",
    note: "Zero fixed prefix bits — catch-all default route to ISP / Internet",
  },
  {
    prefix: 8,
    cidr: "/8",
    mask: "255.0.0.0",
    maskOctets: [255, 0, 0, 0],
    netBits: 8,
    hostBits: 24,
    totalStr: "16,777,216",
    usableStr: "16,777,214",
    note: "1st octet fixed (e.g. 10.0.0.0/8 enterprise private block)",
  },
  {
    prefix: 16,
    cidr: "/16",
    mask: "255.255.0.0",
    maskOctets: [255, 255, 0, 0],
    netBits: 16,
    hostBits: 16,
    totalStr: "65,536",
    usableStr: "65,534",
    note: "First 2 octets fixed (e.g. 10.0.0.0/16 Cloud VPC)",
  },
  {
    prefix: 24,
    cidr: "/24",
    mask: "255.255.255.0",
    maskOctets: [255, 255, 255, 0],
    netBits: 24,
    hostBits: 8,
    totalStr: "256",
    usableStr: "254",
    note: "First 3 octets fixed — standard home/office LAN & cloud subnet",
  },
  {
    prefix: 25,
    cidr: "/25",
    mask: "255.255.255.128",
    maskOctets: [255, 255, 255, 128],
    netBits: 25,
    hostBits: 7,
    totalStr: "128",
    usableStr: "126",
    note: "Splits a /24 in half (1 bit borrowed from 4th octet)",
  },
  {
    prefix: 26,
    cidr: "/26",
    mask: "255.255.255.192",
    maskOctets: [255, 255, 255, 192],
    netBits: 26,
    hostBits: 6,
    totalStr: "64",
    usableStr: "62",
    note: "Quarters a /24 into 4 subnets of 62 usable hosts",
  },
  {
    prefix: 27,
    cidr: "/27",
    mask: "255.255.255.224",
    maskOctets: [255, 255, 255, 224],
    netBits: 27,
    hostBits: 5,
    totalStr: "32",
    usableStr: "30",
    note: "Compact department or server cluster subnet",
  },
  {
    prefix: 28,
    cidr: "/28",
    mask: "255.255.255.240",
    maskOctets: [255, 255, 255, 240],
    netBits: 28,
    hostBits: 4,
    totalStr: "16",
    usableStr: "14",
    note: "Small DMZ or management appliance segment",
  },
  {
    prefix: 29,
    cidr: "/29",
    mask: "255.255.255.248",
    maskOctets: [255, 255, 255, 248],
    netBits: 29,
    hostBits: 3,
    totalStr: "8",
    usableStr: "6",
    note: "Tiny multi-router / HA firewall segment",
  },
  {
    prefix: 30,
    cidr: "/30",
    mask: "255.255.255.252",
    maskOctets: [255, 255, 255, 252],
    netBits: 30,
    hostBits: 2,
    totalStr: "4",
    usableStr: "2",
    note: "Point-to-point WAN link between 2 routers",
  },
];

/* ============================================================================
   REUSABLE 3D ISOMETRIC SUB-ASSEMBLIES (Exact Chapter 1 Geometries!)
   ============================================================================ */
const L_KEYS = Array.from({ length: 36 }, (_, k) => ({
  k,
  x: 11.6 + (k % 12) * 6.8,
  y: 9 + Math.floor(k / 12) * 6.8,
}));

function RackHoles({ post = 7 }: { post?: number }) {
  return (
    <>
      {Array.from({ length: 12 }, (_, k) => (
        <circle
          key={k}
          className="ik-fill"
          cx={post / 2}
          cy={3.5 + k * 4.2}
          r={0.65}
        />
      ))}
    </>
  );
}

/** 1. Reusable 3D Wi-Fi Router (exact Chapter 1 Router geometry) */
function IsoRouterStation({
  ox,
  oy,
  title = "Router LAN",
  ipLabel = "IP = 192.168.1.1",
  lcdTop = "NETWORK /24",
  lcdBot = ".1.1",
  highlighted = false,
  onPress,
  clipId,
}: {
  ox: number;
  oy: number;
  title?: string;
  ipLabel?: string;
  lcdTop?: string;
  lcdBot?: string;
  highlighted?: boolean;
  onPress?: () => void;
  clipId: string;
}) {
  const base = { x: ox, y: oy, z: 0, w: 176, d: 148, h: 9 };
  const body = { x: ox + 18, y: oy + 16, z: base.h + 4, w: 140, d: 68, h: 20 };
  const topDeck = {
    x: ox + 20,
    y: oy + 18,
    z: body.z + body.h,
    w: 136,
    d: 64,
    h: 6,
  };
  const antLBase = { x: ox + 28, y: oy + 8, z: body.z + 8, w: 12, d: 12, h: 10 };
  const antLMast = {
    x: ox + 30,
    y: oy + 10,
    z: antLBase.z + antLBase.h,
    w: 8,
    d: 8,
    h: 54,
  };
  const antRBase = { x: ox + 136, y: oy + 8, z: body.z + 8, w: 12, d: 12, h: 10 };
  const antRMast = {
    x: ox + 138,
    y: oy + 10,
    z: antRBase.z + antRBase.h,
    w: 8,
    d: 8,
    h: 54,
  };
  const keyBox = { x: ox + 116, y: oy + 104, z: base.h, w: 48, d: 24, h: 5.5 };
  const [wifiX, wifiY] = project(
    topDeck.x + topDeck.w / 2,
    topDeck.y + topDeck.d / 2,
    topDeck.z + topDeck.h + 26,
  );

  return (
    <g className="animate-server-descend">
      <Box
        {...base}
        r={12}
        top={
          <>
            {[
              [8, 8],
              [base.w - 8, 8],
              [8, base.d - 8],
              [base.w - 8, base.d - 8],
            ].map(([cx, cy]) => (
              <circle
                key={`rb-${cx}-${cy}`}
                className="ik-fill"
                cx={cx}
                cy={cy}
                r={1.7}
              />
            ))}
            <path className="ik-detail" d={`M 12 91 h ${base.w - 24}`} />
            <g transform="translate(12, 96)">
              <rect
                x={0}
                y={0}
                width={98}
                height={42}
                rx={6}
                fill={highlighted ? "#dbeafe" : "#f6ebd1"}
                stroke={highlighted ? "#2563eb" : "#1e1b18"}
                strokeWidth={highlighted ? 1.8 : 1.3}
              />
              <text
                x={49}
                y={13.5}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={8.1}
                fontWeight={800}
                fontFamily="'Space Grotesk', sans-serif"
              >
                {title}
              </text>
              <rect
                x={5}
                y={19.5}
                width={88}
                height={17}
                rx={4}
                fill={highlighted ? "#93c5fd" : "#e7bfd7"}
                stroke="#1e1b18"
                strokeWidth={0.9}
              />
              <text
                x={49}
                y={30.8}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={7.1}
                fontWeight={700}
                fontFamily="'DM Mono', monospace"
              >
                {ipLabel}
              </text>
            </g>
          </>
        }
      />

      <Box {...antLBase} r={2} className="router-dark-chassis" />
      <Box {...antLMast} r={2} className="router-dark-chassis" />
      <Box {...antRBase} r={2} className="router-dark-chassis" />
      <Box {...antRMast} r={2} className="router-dark-chassis" />

      <Box
        {...body}
        r={8}
        className="router-dark-chassis"
        front={
          <>
            <defs>
              <clipPath id={`${clipId}-rlcd`}>
                <rect x={88} y={4} width={42} height={12} rx={2} />
              </clipPath>
            </defs>
            <circle
              cx={15}
              cy={10}
              r={3.4}
              fill="#ffffff"
              stroke="#38bdf8"
              strokeWidth={1.2}
            />
            {[0, 1, 2, 3].map((idx) => (
              <circle
                key={idx}
                cx={34 + idx * 12.5}
                cy={10}
                r={2.1}
                fill={idx === 0 ? "#10b981" : idx === 1 ? "#38bdf8" : "#f8fafc"}
              />
            ))}
            <rect
              x={88}
              y={4}
              width={42}
              height={12}
              rx={2}
              fill="#090d16"
              stroke="#334155"
              strokeWidth={0.9}
            />
            <g clipPath={`url(#${clipId}-rlcd)`}>
              <text
                x={109}
                y={8.8}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize={3.5}
                fontWeight={700}
                fontFamily="'DM Mono', monospace"
              >
                {lcdTop}
              </text>
              <text
                x={109}
                y={14}
                textAnchor="middle"
                fill="#38bdf8"
                fontSize={4.2}
                fontWeight={700}
                fontFamily="'DM Mono', monospace"
              >
                {lcdBot}
              </text>
            </g>
          </>
        }
      />

      <Box
        {...topDeck}
        r={7}
        className="router-silver-top"
        top={
          <>
            <rect
              className="ik-detail"
              x={6}
              y={6}
              width={topDeck.w - 12}
              height={topDeck.d - 12}
              rx={4.5}
            />
            <g transform={`translate(${topDeck.w / 2}, ${topDeck.d / 2})`}>
              <circle
                cx={0}
                cy={0}
                r={13}
                fill="#f8fafc"
                stroke="#1e1b18"
                strokeWidth={1.4}
              />
              <text
                x={0}
                y={2.5}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={6.8}
                fontWeight={800}
                fontFamily="'Space Grotesk', sans-serif"
              >
                LAN
              </text>
            </g>
          </>
        }
      />

      <Press
        label={`Inspect ${title} (${ipLabel})`}
        onPress={() => onPress?.()}
        data-hot={highlighted}
      >
        <g>
          <Box
            {...keyBox}
            r={5}
            top={
              <>
                <text
                  className="ik-label fw-key"
                  x={4.5}
                  y={14.2}
                  style={{ fontSize: "6px" }}
                >
                  ROUTER
                </text>
                <circle
                  cx={keyBox.w - 6.5}
                  cy={keyBox.d / 2}
                  r={2.8}
                  fill="#3b82f6"
                  stroke="#1e1b18"
                  strokeWidth={1}
                />
              </>
            }
          />
        </g>
      </Press>

      <g
        transform={`translate(${wifiX}, ${wifiY})`}
        style={{ cursor: "pointer" }}
        onClick={() => onPress?.()}
      >
        <circle
          cx={0}
          cy={0}
          r={4}
          fill="#2563eb"
          stroke="#ffffff"
          strokeWidth={1.2}
        />
        <path
          d="M -12 -8 A 16 16 0 0 1 12 -8"
          fill="none"
          stroke="#3b82f6"
          strokeWidth={3.6}
          strokeLinecap="round"
        />
        <path
          d="M -21 -16 A 27 27 0 0 1 21 -16"
          fill="none"
          stroke="#60a5fa"
          strokeWidth={3.6}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

/** 2. Reusable 3D Client Laptop (exact Chapter 1 Laptop geometry) */
function IsoLaptopStation({
  ox,
  oy,
  title = "Laptop",
  ipLabel = "IP = 192.168.1.4",
  screenBadge = "192.168.1.4",
  highlighted = false,
  onPress,
  clipId,
}: {
  ox: number;
  oy: number;
  title?: string;
  ipLabel?: string;
  screenBadge?: string;
  highlighted?: boolean;
  onPress?: () => void;
  clipId: string;
}) {
  const base = { x: ox, y: oy, z: 0, w: 180, d: 140, h: 8 };
  const deck = { x: ox + 14, y: oy + 16, z: base.h, w: 104, d: 70, h: 7 };
  const lid = {
    x: deck.x,
    y: deck.y,
    z: deck.z + deck.h,
    w: deck.w,
    d: 4,
    h: 62,
  };
  const screen = { x: 5, y: 5, w: lid.w - 10, h: 49 };
  const keyBox = {
    x: deck.x + deck.w + 4,
    y: oy + 48,
    z: deck.z + 1,
    w: 46,
    d: 24,
    h: 5.5,
  };

  return (
    <g className="animate-server-descend">
      <Box
        {...base}
        r={10}
        top={
          <>
            {[
              [8, 8],
              [base.w - 8, 8],
              [8, base.d - 8],
              [base.w - 8, base.d - 8],
            ].map(([cx, cy]) => (
              <circle
                key={`lb-${cx}-${cy}`}
                className="ik-fill"
                cx={cx}
                cy={cy}
                r={1.6}
              />
            ))}
            <path className="ik-detail" d={`M 12 90 h ${base.w - 24}`} />
            <g transform="translate(14, 94)">
              <rect
                x={0}
                y={0}
                width={108}
                height={39}
                rx={6}
                fill={highlighted ? "#dbeafe" : "#f6ebd1"}
                stroke={highlighted ? "#2563eb" : "#1e1b18"}
                strokeWidth={highlighted ? 1.8 : 1.3}
              />
              <text
                x={54}
                y={13}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={8.1}
                fontWeight={800}
                fontFamily="'Space Grotesk', sans-serif"
              >
                {title}
              </text>
              <rect
                x={6}
                y={18}
                width={96}
                height={16.5}
                rx={4}
                fill={highlighted ? "#93c5fd" : "#e7bfd7"}
                stroke="#1e1b18"
                strokeWidth={0.9}
              />
              <text
                x={54}
                y={29}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={7.1}
                fontWeight={700}
                fontFamily="'DM Mono', monospace"
              >
                {ipLabel}
              </text>
            </g>
          </>
        }
      />

      <Box
        {...deck}
        r={5}
        top={
          <>
            {L_KEYS.map((key) => (
              <rect
                key={key.k}
                className="ik-detail"
                x={key.x}
                y={key.y}
                width={5.4}
                height={5.4}
                rx={1}
              />
            ))}
            <rect
              className="ik-detail"
              x={33}
              y={41}
              width={38}
              height={21}
              rx={2.4}
            />
          </>
        }
      />

      <Box
        {...lid}
        r={2}
        front={
          <>
            <defs>
              <clipPath id={`${clipId}-lscr`}>
                <rect
                  x={screen.x}
                  y={screen.y}
                  width={screen.w}
                  height={screen.h}
                  rx={3}
                />
              </clipPath>
            </defs>
            <rect
              className="ik-screen"
              x={screen.x}
              y={screen.y}
              width={screen.w}
              height={screen.h}
              rx={3}
            />
            <g clipPath={`url(#${clipId}-lscr)`}>
              <rect
                x={screen.x}
                y={screen.y}
                width={screen.w}
                height={screen.h}
                fill={highlighted ? "#0369a1" : "#0284c7"}
              />
              <rect
                x={screen.x + 18}
                y={screen.y + 5}
                width={screen.w - 23}
                height={32}
                rx={2}
                fill="#ffffff"
              />
              <circle
                cx={screen.x + 22}
                cy={screen.y + 8.5}
                r={1.1}
                fill="#ef4444"
              />
              <circle
                cx={screen.x + 25.5}
                cy={screen.y + 8.5}
                r={1.1}
                fill="#f59e0b"
              />
              <circle
                cx={screen.x + 29}
                cy={screen.y + 8.5}
                r={1.1}
                fill="#10b981"
              />
              <rect
                x={screen.x + 21}
                y={screen.y + 12}
                width={screen.w - 29}
                height={7}
                rx={1.2}
                fill="#38bdf8"
              />
              <rect
                x={screen.x}
                y={screen.y + screen.h - 8}
                width={screen.w}
                height={8}
                fill="#0f172a"
              />
              <text
                x={screen.x + screen.w / 2}
                y={screen.y + screen.h - 2.4}
                fill="#f8fafc"
                fontSize={4.5}
                fontWeight={700}
                textAnchor="middle"
                fontFamily="'DM Mono', monospace"
              >
                {screenBadge}
              </text>
            </g>
          </>
        }
      />

      <Press
        label={`Select ${title} (${ipLabel})`}
        onPress={() => onPress?.()}
        data-hot={highlighted}
      >
        <g>
          <Box
            {...keyBox}
            r={4.5}
            top={
              <>
                <text
                  className="ik-label fw-key"
                  x={4.5}
                  y={14}
                  style={{ fontSize: "6px" }}
                >
                  HOST
                </text>
                <circle
                  cx={keyBox.w - 6.5}
                  cy={keyBox.d / 2}
                  r={2.6}
                  fill={highlighted ? "#10b981" : "#3b82f6"}
                  stroke="#1e1b18"
                  strokeWidth={1}
                />
              </>
            }
          />
        </g>
      </Press>
    </g>
  );
}

/** 3. Reusable 3D Smartphone / Tablet Dock Station (exact Chapter 1 Phone style) */
function IsoSmartDeviceStation({
  ox,
  oy,
  title = "Smartphone",
  ipLabel = "IP = 192.168.1.2",
  screenHeader = "HOST ONLINE",
  screenSub = "192.168.1.2",
  isTablet = false,
  highlighted = false,
  onPress,
}: {
  ox: number;
  oy: number;
  title?: string;
  ipLabel?: string;
  screenHeader?: string;
  screenSub?: string;
  isTablet?: boolean;
  highlighted?: boolean;
  onPress?: () => void;
}) {
  const base = { x: ox, y: oy, z: 0, w: 172, d: 138, h: 8 };
  const dock = {
    x: ox + (isTablet ? 18 : 26),
    y: oy + 14,
    z: base.h,
    w: isTablet ? 132 : 114,
    d: isTablet ? 74 : 66,
    h: 4,
  };
  const body = {
    x: dock.x + 6,
    y: dock.y + 4,
    z: dock.z + dock.h,
    w: dock.w - 12,
    d: dock.d - 8,
    h: 7.5,
  };
  const keyBox = { x: ox + 114, y: oy + 96, z: base.h, w: 46, d: 24, h: 5.5 };

  return (
    <g className="animate-server-descend">
      <Box
        {...base}
        r={10}
        top={
          <>
            {[
              [8, 8],
              [base.w - 8, 8],
              [8, base.d - 8],
              [base.w - 8, base.d - 8],
            ].map(([cx, cy]) => (
              <circle
                key={`ph-${cx}-${cy}`}
                className="ik-fill"
                cx={cx}
                cy={cy}
                r={1.6}
              />
            ))}
            <path className="ik-detail" d={`M 12 89 h ${base.w - 24}`} />
            <g transform="translate(12, 93)">
              <rect
                x={0}
                y={0}
                width={98}
                height={39}
                rx={6}
                fill={highlighted ? "#dbeafe" : "#f6ebd1"}
                stroke={highlighted ? "#2563eb" : "#1e1b18"}
                strokeWidth={highlighted ? 1.8 : 1.3}
              />
              <text
                x={49}
                y={13}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={8.1}
                fontWeight={800}
                fontFamily="'Space Grotesk', sans-serif"
              >
                {title}
              </text>
              <rect
                x={5}
                y={18}
                width={88}
                height={16.5}
                rx={4}
                fill={highlighted ? "#93c5fd" : "#e7bfd7"}
                stroke="#1e1b18"
                strokeWidth={0.9}
              />
              <text
                x={49}
                y={29}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={7.1}
                fontWeight={700}
                fontFamily="'DM Mono', monospace"
              >
                {ipLabel}
              </text>
            </g>
          </>
        }
      />

      <Box {...dock} r={8} />
      <Box
        {...body}
        r={8}
        className="router-silver-top"
        top={
          <>
            <rect
              x={2}
              y={2}
              width={body.w - 4}
              height={body.d - 4}
              rx={6}
              fill="#ffffff"
              stroke="#52525b"
              strokeWidth={1}
            />
            <circle
              cx={body.w - 8}
              cy={body.d / 2}
              r={3.8}
              fill="#f4f4f5"
              stroke="#52525b"
              strokeWidth={1}
            />
            <rect
              x={11}
              y={6}
              width={body.w - 25}
              height={body.d - 12}
              rx={3.5}
              fill={highlighted ? "#0c4a6e" : "#111827"}
              stroke="#1e293b"
              strokeWidth={1}
            />
            <text
              x={(body.w - 3) / 2}
              y={body.d / 2 - 3}
              textAnchor="middle"
              fill="#93c5fd"
              fontSize={4.8}
              fontWeight={700}
              fontFamily="'Space Grotesk', sans-serif"
            >
              {screenHeader}
            </text>
            <text
              x={(body.w - 3) / 2}
              y={body.d / 2 + 6.5}
              textAnchor="middle"
              fill="#ffffff"
              fontSize={5.8}
              fontWeight={700}
              fontFamily="'DM Mono', monospace"
            >
              {screenSub}
            </text>
          </>
        }
      />

      <Press
        label={`Inspect ${title} (${ipLabel})`}
        onPress={() => onPress?.()}
        data-hot={highlighted}
      >
        <g>
          <Box
            {...keyBox}
            r={4.5}
            top={
              <>
                <text
                  className="ik-label fw-key"
                  x={4.5}
                  y={14}
                  style={{ fontSize: "6px" }}
                >
                  {isTablet ? "TAB" : "DHCP"}
                </text>
                <circle
                  cx={keyBox.w - 6.5}
                  cy={keyBox.d / 2}
                  r={2.6}
                  fill={highlighted ? "#10b981" : "#3b82f6"}
                  stroke="#1e1b18"
                  strokeWidth={1}
                />
              </>
            }
          />
        </g>
      </Press>
    </g>
  );
}

/** 4. Reusable Compact 3D Network Printer Station */
function IsoPrinterMiniStation({
  ox,
  oy,
  title = "Printer",
  ipLabel = "IP = 192.168.1.5",
  highlighted = false,
  onPress,
}: {
  ox: number;
  oy: number;
  title?: string;
  ipLabel?: string;
  highlighted?: boolean;
  onPress?: () => void;
}) {
  const base = { x: ox, y: oy, z: 0, w: 172, d: 140, h: 8 };
  const body = { x: ox + 22, y: oy + 16, z: base.h, w: 120, d: 66, h: 24 };
  const tray = {
    x: ox + 36,
    y: oy + 24,
    z: body.z + body.h,
    w: 92,
    d: 44,
    h: 6,
  };
  const paperSheet = {
    x: ox + 48,
    y: oy + 28,
    z: tray.z + tray.h,
    w: 68,
    d: 32,
    h: 2.5,
  };
  const keyBox = { x: ox + 114, y: oy + 96, z: base.h, w: 46, d: 24, h: 5.5 };

  return (
    <g className="animate-server-descend">
      <Box
        {...base}
        r={10}
        top={
          <>
            {[
              [8, 8],
              [base.w - 8, 8],
              [8, base.d - 8],
              [base.w - 8, base.d - 8],
            ].map(([cx, cy]) => (
              <circle
                key={`pr-${cx}-${cy}`}
                className="ik-fill"
                cx={cx}
                cy={cy}
                r={1.6}
              />
            ))}
            <path className="ik-detail" d={`M 12 89 h ${base.w - 24}`} />
            <g transform="translate(12, 93)">
              <rect
                x={0}
                y={0}
                width={98}
                height={39}
                rx={6}
                fill={highlighted ? "#d1fae5" : "#f6ebd1"}
                stroke={highlighted ? "#059669" : "#1e1b18"}
                strokeWidth={highlighted ? 1.8 : 1.3}
              />
              <text
                x={49}
                y={13}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={8.1}
                fontWeight={800}
                fontFamily="'Space Grotesk', sans-serif"
              >
                {title}
              </text>
              <rect
                x={5}
                y={18}
                width={88}
                height={16.5}
                rx={4}
                fill={highlighted ? "#86efac" : "#e7bfd7"}
                stroke="#1e1b18"
                strokeWidth={0.9}
              />
              <text
                x={49}
                y={29}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={7.1}
                fontWeight={700}
                fontFamily="'DM Mono', monospace"
              >
                {ipLabel}
              </text>
            </g>
          </>
        }
      />

      <Box
        {...body}
        r={7}
        front={
          <>
            <circle
              cx={14}
              cy={12}
              r={2.4}
              fill={highlighted ? "#10b981" : "#3b82f6"}
            />
            <rect
              className="ik-screen"
              x={24}
              y={6}
              width={56}
              height={12}
              rx={2}
            />
            <text
              className="ik-screen-text"
              x={52}
              y={14}
              fontSize={5.4}
              fontWeight={700}
              textAnchor="middle"
            >
              {highlighted ? "PRINTING OK" : "READY .1.5"}
            </text>
          </>
        }
      />
      <Box {...tray} r={5} className="router-dark-chassis" />
      <Box
        {...paperSheet}
        r={2}
        top={
          <>
            <line
              x1={10}
              y1={9}
              x2={56}
              y2={9}
              stroke="#64748b"
              strokeWidth={1.3}
            />
            <line
              x1={10}
              y1={16}
              x2={48}
              y2={16}
              stroke="#64748b"
              strokeWidth={1.3}
            />
            <line
              x1={10}
              y1={23}
              x2={52}
              y2={23}
              stroke="#10b981"
              strokeWidth={1.5}
            />
          </>
        }
      />

      <Press
        label={`Print test page on ${title}`}
        onPress={() => onPress?.()}
        data-hot={highlighted}
      >
        <g>
          <Box
            {...keyBox}
            r={4.5}
            top={
              <>
                <text
                  className="ik-label fw-key"
                  x={4.5}
                  y={14}
                  style={{ fontSize: "6px" }}
                >
                  PRINT
                </text>
                <circle
                  cx={keyBox.w - 6.5}
                  cy={keyBox.d / 2}
                  r={2.6}
                  fill="#10b981"
                  stroke="#1e1b18"
                  strokeWidth={1}
                />
              </>
            }
          />
        </g>
      </Press>
    </g>
  );
}

/** 5. Reusable 3D Server Rack / Cloud Node Station (exact Chapter 1 Server Rack) */
function IsoServerRackStation({
  ox,
  oy,
  title = "WAN / Cloud",
  ipLabel = "0.0.0.0/0",
  badgeText = "WAN",
  lcdTop = "PUBLIC NET",
  lcdBot = "INTERNET",
  highlighted = false,
  onPress,
}: {
  ox: number;
  oy: number;
  title?: string;
  ipLabel?: string;
  badgeText?: string;
  lcdTop?: string;
  lcdBot?: string;
  highlighted?: boolean;
  onPress?: () => void;
}) {
  const base = { x: ox, y: oy, z: 0, w: 172, d: 142, h: 8 };
  const post = 7;
  const rack = { x: ox + 14, y: oy + 12, w: 132, d: 44 };
  const plinth = { ...rack, z: base.h, h: 6 };
  const z0 = plinth.z + plinth.h;
  const unit = {
    x: rack.x + post,
    y: rack.y + 1,
    w: rack.w - 2 * post,
    d: rack.d - 2,
  };
  const lower = { ...unit, z: z0, h: 13 };
  const core = { ...unit, z: lower.z + lower.h + 1.5, h: 46 };
  const cap = { ...rack, z: core.z + core.h + 1.5, h: 6 };
  const leftPost = { x: rack.x, y: rack.y, z: z0, w: post, d: rack.d, h: cap.z - z0 };
  const rightPost = { ...leftPost, x: rack.x + rack.w - post };
  const keyBox = { x: ox + 112, y: oy + 98, z: base.h, w: 48, d: 24, h: 6 };

  return (
    <g className="animate-server-descend">
      <Box
        {...base}
        r={10}
        top={
          <>
            {[
              [8, 8],
              [base.w - 8, 8],
              [8, base.d - 8],
              [base.w - 8, base.d - 8],
            ].map(([cx, cy]) => (
              <circle
                key={`sr-${cx}-${cy}`}
                className="ik-fill"
                cx={cx}
                cy={cy}
                r={1.6}
              />
            ))}
            <path className="ik-detail" d={`M 12 90 h ${base.w - 24}`} />
            <g transform="translate(12, 94)">
              <rect
                x={0}
                y={0}
                width={96}
                height={40}
                rx={6}
                fill={highlighted ? "#dbeafe" : "#f6ebd1"}
                stroke={highlighted ? "#2563eb" : "#1e1b18"}
                strokeWidth={highlighted ? 1.8 : 1.3}
              />
              <text
                x={48}
                y={13}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={8}
                fontWeight={800}
                fontFamily="'Space Grotesk', sans-serif"
              >
                {title}
              </text>
              <rect
                x={5}
                y={18.5}
                width={86}
                height={16.5}
                rx={4}
                fill={highlighted ? "#93c5fd" : "#e7bfd7"}
                stroke="#1e1b18"
                strokeWidth={0.9}
              />
              <text
                x={48}
                y={29.5}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={7}
                fontWeight={700}
                fontFamily="'DM Mono', monospace"
              >
                {ipLabel}
              </text>
            </g>
          </>
        }
      />

      <Box {...plinth} r={3} />
      <Box {...leftPost} r={1.5} front={<RackHoles post={post} />} />
      <Box
        {...lower}
        r={1.5}
        front={
          <>
            <circle cx={8} cy={6.5} r={2} fill="#10b981" />
            <circle cx={15} cy={6.5} r={1.4} fill="#f59e0b" />
          </>
        }
      />
      <Box
        {...core}
        r={2}
        className="dns-gold-unit"
        front={
          <>
            <rect
              x={7}
              y={5}
              width={60}
              height={17}
              rx={2.2}
              fill="#18181b"
              stroke="#27272a"
              strokeWidth={1}
            />
            <text
              x={11}
              y={11.5}
              fontSize={4.5}
              fontWeight={700}
              fill="#a1a1aa"
              fontFamily="'DM Mono', monospace"
            >
              {lcdTop}
            </text>
            <text
              x={11}
              y={18.8}
              fontSize={5.4}
              fontWeight={700}
              fill="#34d399"
              fontFamily="'DM Mono', monospace"
            >
              {lcdBot}
            </text>
            <text
              x={74}
              y={12}
              fill="#1e1b18"
              fontSize={6}
              fontWeight={800}
              fontFamily="'Space Grotesk', sans-serif"
            >
              {badgeText}
            </text>
          </>
        }
      />
      <Box {...rightPost} r={1.5} front={<RackHoles post={post} />} />
      <Box
        {...cap}
        r={3.5}
        className="dns-gold-unit"
        top={
          <g transform={`translate(${rack.w / 2}, ${rack.d / 2})`}>
            <circle
              cx={0}
              cy={0}
              r={11.5}
              fill="#fff7df"
              stroke="#1e1b18"
              strokeWidth={1.5}
            />
            <text
              x={0}
              y={2.5}
              textAnchor="middle"
              fill="#1e1b18"
              fontSize={6.5}
              fontWeight={800}
              fontFamily="'Space Grotesk', sans-serif"
            >
              {badgeText}
            </text>
          </g>
        }
      />

      <Press
        label={`Inspect ${title} (${ipLabel})`}
        onPress={() => onPress?.()}
        data-hot={highlighted}
      >
        <g>
          <Box
            {...keyBox}
            r={5}
            top={
              <>
                <text
                  className="ik-label fw-key"
                  x={5}
                  y={14.5}
                  style={{ fontSize: "6px" }}
                >
                  {badgeText}
                </text>
                <circle
                  cx={keyBox.w - 7}
                  cy={keyBox.d / 2}
                  r={2.8}
                  fill="#10b981"
                  stroke="#1e1b18"
                  strokeWidth={1}
                />
              </>
            }
          />
        </g>
      </Press>
    </g>
  );
}

/* ============================================================================
   STAGE CAMERA VIEWBOXES (Centered 2D Screen Coordinates per Step)
   ============================================================================ */
const STAGE_VIEWBOXES: Record<CidrStage, string> = {
  // Stage 0: Network (192.168.1.0/24) vs Individual Hosts (.1 .. .5) + Summary Card
  0: makeScreenViewBox(-560, 825, -245, 435, 2.15, 42),
  // Stage 1: DHCP DORA (Smartphone <-> Wi-Fi Router DHCP Server + Lease Card)
  1: makeScreenViewBox(-410, 775, -185, 365, 2.15, 40),
  // Stage 2: LAN vs WAN + Interactive Offline Toggle
  2: makeScreenViewBox(-560, 785, -220, 410, 2.15, 42),
  // Stage 3: Network Portion vs Host Portion (192.168.1.10/24 4 Octet Cuboids + Binary)
  3: makeScreenViewBox(-145, 1080, -110, 420, 2.15, 38),
  // Stage 4: Host Calculation Formula (2^h - 2) — /24 vs /16 Interactive Comparison
  4: makeScreenViewBox(-420, 820, -170, 410, 2.15, 38),
  // Stage 5: Common CIDR Prefixes (/8 .. /30) & Default Route 0.0.0.0/0
  5: makeScreenViewBox(-440, 840, -185, 425, 2.15, 38),
  // Stage 6: Cloud VPC Subnetting (10.0.0.0/16 -> Public .1.0/24, App .2.0/24, DB .3.0/24)
  6: makeScreenViewBox(-560, 820, -235, 430, 2.15, 42),
};

interface NetworksHostsCidrDiagramProps {
  stage?: CidrStage;
}

export default function NetworksHostsCidrDiagram({
  stage = 0,
}: NetworksHostsCidrDiagramProps) {
  const camera = useInteractiveSvgCamera(STAGE_VIEWBOXES[stage], {
    transitionDurationMs: 880,
  });

  const clip = useId().replace(/:/g, "");
  const demo = useDemoTap(() => {}, { delay: 1400 });

  // Interactive states per step
  const [selectedHostIdx, setSelectedHostIdx] = useState<number>(3); // Default Laptop (.4)
  const [doraIdx, setDoraIdx] = useState<DoraPhase>(0);
  const [doraAuto, setDoraAuto] = useState<boolean>(true);
  const [wanOnline, setWanOnline] = useState<boolean>(true);
  const [sampleHostOctetIdx, setSampleHostOctetIdx] = useState<number>(0); // 10, 1, 2, 3, 5
  const [calcMode, setCalcMode] = useState<"24" | "16">("24");
  const [selectedPrefixIdx, setSelectedPrefixIdx] = useState<number>(3); // Default /24
  const [selectedVpcTier, setSelectedVpcTier] = useState<0 | 1 | 2>(0);

  // Continuous 0..1 packet progress loop
  const [packetT, setPacketT] = useState<number>(0);
  const cycleCountRef = useRef<number>(0);

  useEffect(() => {
    playSound("whoosh");
    if (stage === 1) {
      setDoraIdx(0);
      setDoraAuto(true);
    }
  }, [stage]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;

      setPacketT((prev) => {
        const speed = stage === 1 ? 0.00058 : 0.00062;
        const next = prev + dt * speed;
        if (next >= 1) {
          cycleCountRef.current += 1;
          if (stage === 1 && doraAuto) {
            setDoraIdx((d) => ((d + 1) % 4) as DoraPhase);
          }
          return 0;
        }
        return next;
      });

      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [stage, doraAuto]);

  /* ==========================================================================
     STAGE 0 COORDINATES: NETWORK (192.168.1.0/24) & 5 HOSTS (.1 – .5)
     ========================================================================== */
  const s0RouterPos: [number, number] = [-10, -15];
  const s0PhonePos: [number, number] = [-275, -15];
  const s0TabletPos: [number, number] = [245, -210];
  const s0LaptopPos: [number, number] = [-15, 245];
  const s0PrinterPos: [number, number] = [255, 215];

  const s0Centers = [
    project(s0RouterPos[0] + 88, s0RouterPos[1] + 74, 10),
    project(s0PhonePos[0] + 86, s0PhonePos[1] + 69, 10),
    project(s0TabletPos[0] + 86, s0TabletPos[1] + 69, 10),
    project(s0LaptopPos[0] + 90, s0LaptopPos[1] + 70, 10),
    project(s0PrinterPos[0] + 86, s0PrinterPos[1] + 70, 10),
  ];

  // Local P2P packet between Laptop (.4) -> Printer (.5) showing LAN hosts talk directly!
  const [s0LapPt, s0PrnPt] = [s0Centers[3], s0Centers[4]];
  const s0DotX = s0LapPt[0] + (s0PrnPt[0] - s0LapPt[0]) * packetT;
  const s0DotY = s0LapPt[1] + (s0PrnPt[1] - s0LapPt[1]) * packetT;

  /* ==========================================================================
     STAGE 1 COORDINATES: DHCP DORA (Smartphone <-> Router DHCP Server)
     ========================================================================== */
  const s1PhonePos: [number, number] = [-165, 155];
  const s1RouterPos: [number, number] = [135, -115];
  const s1PhoneLink = project(s1PhonePos[0] + 150, s1PhonePos[1] + 30, 14);
  const s1RouterLink = project(s1RouterPos[0] + 18, s1RouterPos[1] + 125, 14);
  const activeDora = DORA_STEPS[doraIdx];
  const doraFrom = activeDora.dir === "out" ? s1PhoneLink : s1RouterLink;
  const doraTo = activeDora.dir === "out" ? s1RouterLink : s1PhoneLink;
  const doraDotX = doraFrom[0] + (doraTo[0] - doraFrom[0]) * packetT;
  const doraDotY = doraFrom[1] + (doraTo[1] - doraFrom[1]) * packetT;

  /* ==========================================================================
     STAGE 2 COORDINATES: LAN vs WAN (Offline Local Comm Works!)
     ========================================================================== */
  const s2LaptopPos: [number, number] = [-235, 225];
  const s2PrinterPos: [number, number] = [30, 295];
  const s2RouterPos: [number, number] = [-55, -25];
  const s2WanPos: [number, number] = [295, -245];

  const s2LapC = project(s2LaptopPos[0] + 155, s2LaptopPos[1] + 70, 12);
  const s2PrnC = project(s2PrinterPos[0] + 20, s2PrinterPos[1] + 70, 12);
  const s2RtrC = project(s2RouterPos[0] + 155, s2RouterPos[1] + 35, 14);
  const s2WanC = project(s2WanPos[0] + 20, s2WanPos[1] + 115, 14);

  const lanDotX = s2LapC[0] + (s2PrnC[0] - s2LapC[0]) * packetT;
  const lanDotY = s2LapC[1] + (s2PrnC[1] - s2LapC[1]) * packetT;
  const wanDotX = s2RtrC[0] + (s2WanC[0] - s2RtrC[0]) * packetT;
  const wanDotY = s2RtrC[1] + (s2WanC[1] - s2RtrC[1]) * packetT;

  /* ==========================================================================
     STAGE 3 COORDINATES: 4 OCTET CUBOIDS (192 . 168 . 1 . X / 24)
     ========================================================================== */
  const SAMPLE_HOST_OCTETS = [
    { val: 10, role: "Workstation (.10)" },
    { val: 1, role: "Router LAN (.1)" },
    { val: 2, role: "Smartphone (.2)" },
    { val: 3, role: "Laptop (.3)" },
    { val: 5, role: "Printer (.5)" },
  ] as const;
  const curHostSample = SAMPLE_HOST_OCTETS[sampleHostOctetIdx];
  const s3Octets = [192, 168, 1, curHostSample.val] as const;
  const S3_CUBOIDS = Array.from({ length: 4 }, (_, idx) => ({
    idx,
    x: 195 + idx * 72,
    y: 45,
    z: 0,
    w: 58,
    d: 58,
    h: 15,
  }));
  const S3_TOP_CENTERS = S3_CUBOIDS.map((c) =>
    project(c.x + c.w * 0.6, c.y + c.d * 0.2, c.z + c.h),
  );

  /* ==========================================================================
     STAGE 5 DATA: SELECTED CIDR ENTRY (/0, /8, /16, /24 .. /30)
     ========================================================================== */
  const activePrefix = CIDR_PREFIX_TABLE[selectedPrefixIdx] ?? CIDR_PREFIX_TABLE[3];
  const S5_MASK_CUBOIDS = Array.from({ length: 4 }, (_, idx) => ({
    idx,
    x: -45 + idx * 66,
    y: 155,
    z: 0,
    w: 54,
    d: 54,
    h: 14,
  }));

  /* ==========================================================================
     STAGE 6 COORDINATES: CLOUD VPC 10.0.0.0/16 -> 3 x /24 SUBNETS
     ========================================================================== */
  const s6PubPos: [number, number] = [-265, 5];
  const s6AppPos: [number, number] = [5, 5];
  const s6DbPos: [number, number] = [275, 5];
  const s6PubC = project(s6PubPos[0] + 165, s6PubPos[1] + 74, 14);
  const s6AppL = project(s6AppPos[0] + 12, s6AppPos[1] + 74, 14);
  const s6AppR = project(s6AppPos[0] + 165, s6AppPos[1] + 74, 14);
  const s6DbL = project(s6DbPos[0] + 12, s6DbPos[1] + 74, 14);

  const vpcSeg = packetT < 0.5 ? packetT * 2 : (packetT - 0.5) * 2;
  const vpcDotX =
    packetT < 0.5
      ? s6PubC[0] + (s6AppL[0] - s6PubC[0]) * vpcSeg
      : s6AppR[0] + (s6DbL[0] - s6AppR[0]) * vpcSeg;
  const vpcDotY =
    packetT < 0.5
      ? s6PubC[1] + (s6AppL[1] - s6PubC[1]) * vpcSeg
      : s6AppR[1] + (s6DbL[1] - s6AppR[1]) * vpcSeg;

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
        viewBox={camera.viewBox}
        className="fig-dns-scene fig-security-key fig-firewall-rack"
        label={`Step ${stage + 1} of 7: Interactive 3D isometric visualization of Networks, Hosts, DHCP DORA, LAN vs WAN, CIDR Notation, Host Math, and Cloud Subnets.`}
      >
        <IsoGridBackground viewBox={camera.viewBox} />
        <g ref={demo.ref}>
          {/* =================================================================
              STEP 1 (stage === 0): WHAT IS A NETWORK vs WHAT IS A HOST?
             ================================================================= */}
          {stage === 0 && (
            <g key="stage-0-network-vs-hosts">
              {/* Isometric Network Boundary Halo around all 5 connected devices */}
              <ellipse
                cx={-45}
                cy={125}
                rx={445}
                ry={225}
                fill="rgba(59, 130, 246, 0.055)"
                stroke="#3b82f6"
                strokeWidth={2.2}
                strokeDasharray="10 7"
              />

              {/* Top Network Identifier Pill */}
              <g transform="translate(-45, -135)">
                <rect
                  x={-165}
                  y={-15}
                  width={330}
                  height={32}
                  rx={16}
                  fill="#1e1b18"
                  opacity={0.14}
                />
                <rect
                  x={-165}
                  y={-17}
                  width={330}
                  height={32}
                  rx={16}
                  fill="#dbeafe"
                  stroke="#1e1b18"
                  strokeWidth={1.8}
                />
                <text
                  x={0}
                  y={3.5}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={11}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  NETWORK: 192.168.1.0/24 (5 Connected Devices)
                </text>
              </g>

              {/* Radial Lines from Router (.1) to all 4 Hosts (.2, .3, .4, .5) */}
              {[1, 2, 3, 4].map((hIdx) => (
                <line
                  key={`s0-link-${hIdx}`}
                  x1={s0Centers[0][0]}
                  y1={s0Centers[0][1]}
                  x2={s0Centers[hIdx][0]}
                  y2={s0Centers[hIdx][1]}
                  stroke={
                    selectedHostIdx === hIdx ? "#2563eb" : "var(--ink, #1e1b18)"
                  }
                  strokeWidth={selectedHostIdx === hIdx ? 3 : 2.1}
                  opacity={selectedHostIdx === hIdx ? 0.95 : 0.45}
                  strokeLinecap="round"
                />
              ))}

              {/* Direct Local LAN Peer-to-Peer Packet (Laptop .4 -> Printer .5 without Internet!) */}
              <line
                x1={s0LapPt[0]}
                y1={s0LapPt[1]}
                x2={s0PrnPt[0]}
                y2={s0PrnPt[1]}
                stroke="#10b981"
                strokeWidth={2.4}
                strokeDasharray="6 5"
              />
              <circle
                cx={s0DotX}
                cy={s0DotY}
                r={9.5}
                fill="rgba(16, 185, 129, 0.3)"
              />
              <circle
                cx={s0DotX}
                cy={s0DotY}
                r={5.4}
                fill="#10b981"
                stroke="#ffffff"
                strokeWidth={1.6}
              />

              {/* Render the 5 Hardware Devices in Isometric Depth Order */}
              <IsoSmartDeviceStation
                ox={s0TabletPos[0]}
                oy={s0TabletPos[1]}
                title="Tablet"
                ipLabel="IP = 192.168.1.3"
                screenHeader="HOST #2 · TABLET"
                screenSub="192.168.1.3"
                isTablet
                highlighted={selectedHostIdx === 2}
                onPress={() => {
                  setSelectedHostIdx(2);
                  playSound("toggle");
                }}
              />
              <IsoSmartDeviceStation
                ox={s0PhonePos[0]}
                oy={s0PhonePos[1]}
                title="Smartphone"
                ipLabel="IP = 192.168.1.2"
                screenHeader="HOST #1 · PHONE"
                screenSub="192.168.1.2"
                highlighted={selectedHostIdx === 1}
                onPress={() => {
                  setSelectedHostIdx(1);
                  playSound("toggle");
                }}
              />
              <IsoRouterStation
                ox={s0RouterPos[0]}
                oy={s0RouterPos[1]}
                title="Router LAN"
                ipLabel="IP = 192.168.1.1"
                lcdTop="NETWORK /24"
                lcdBot="192.168.1.1"
                highlighted={selectedHostIdx === 0}
                onPress={() => {
                  setSelectedHostIdx(0);
                  playSound("toggle");
                }}
                clipId={`${clip}-s0r`}
              />
              <IsoPrinterMiniStation
                ox={s0PrinterPos[0]}
                oy={s0PrinterPos[1]}
                title="Printer"
                ipLabel="IP = 192.168.1.5"
                highlighted={selectedHostIdx === 4}
                onPress={() => {
                  setSelectedHostIdx(4);
                  playSound("complete");
                }}
              />
              <IsoLaptopStation
                ox={s0LaptopPos[0]}
                oy={s0LaptopPos[1]}
                title="Laptop"
                ipLabel="IP = 192.168.1.4"
                screenBadge="IP 192.168.1.4"
                highlighted={selectedHostIdx === 3}
                onPress={() => {
                  setSelectedHostIdx(3);
                  playSound("toggle");
                }}
                clipId={`${clip}-s0l`}
              />

              {/* Right-Side Signature Comparison Cards: Network vs Selected Host */}
              <g transform="translate(455, -85)" className="animate-card-slide">
                <rect
                  x={3}
                  y={4}
                  width={330}
                  height={98}
                  rx={8}
                  fill="#1e1b18"
                  opacity={0.14}
                />
                <rect
                  x={0}
                  y={0}
                  width={330}
                  height={98}
                  rx={8}
                  fill="#f6ebd1"
                  stroke="#1e1b18"
                  strokeWidth={1.7}
                />
                <rect
                  x={14}
                  y={10}
                  width={302}
                  height={23}
                  rx={4.5}
                  fill="#dbeafe"
                  stroke="#93c5fd"
                  strokeWidth={1}
                />
                <text
                  x={165}
                  y={25.5}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={11}
                  fontWeight={800}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  NETWORK (The Whole Group)
                </text>
                <text
                  x={165}
                  y={54}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={13}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  192.168.1.0/24
                </text>
                <text
                  x={165}
                  y={77}
                  textAnchor="middle"
                  fill="#4a433b"
                  fontSize={9.6}
                  fontWeight={600}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  Collection of interconnected devices (works offline!)
                </text>
              </g>

              <g transform="translate(455, 35)" className="animate-card-slide">
                <rect
                  x={3}
                  y={4}
                  width={330}
                  height={114}
                  rx={8}
                  fill="#1e1b18"
                  opacity={0.14}
                />
                <rect
                  x={0}
                  y={0}
                  width={330}
                  height={114}
                  rx={8}
                  fill="#f6ebd1"
                  stroke="#1e1b18"
                  strokeWidth={1.7}
                />
                <rect
                  x={14}
                  y={10}
                  width={302}
                  height={23}
                  rx={4.5}
                  fill="#e7bfd7"
                  stroke="#c59ab4"
                  strokeWidth={1}
                />
                <text
                  x={165}
                  y={25.5}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={11}
                  fontWeight={800}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  {`SELECTED HOST (${NETWORK_HOSTS[selectedHostIdx].name})`}
                </text>
                <text
                  x={165}
                  y={55}
                  textAnchor="middle"
                  fill="#059669"
                  fontSize={13.5}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  {NETWORK_HOSTS[selectedHostIdx].ip}
                </text>
                <text
                  x={165}
                  y={78}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={9.6}
                  fontWeight={700}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  Individual participant with its own IP interface
                </text>
                <text
                  x={165}
                  y={97}
                  textAnchor="middle"
                  fill="#6e675b"
                  fontSize={8.8}
                  fontWeight={700}
                  fontFamily="'DM Mono', monospace"
                >
                  Click any 3D device on the left to inspect its Host IP!
                </text>
              </g>
            </g>
          )}

          {/* =================================================================
              STEP 2 (stage === 1): DHCP & THE 4-STAGE DORA HANDSHAKE
             ================================================================= */}
          {stage === 1 && (
            <g key="stage-1-dhcp-dora">
              {/* Clickable Top DORA 4-Stage Selector Bar */}
              <g transform="translate(155, -135)">
                {DORA_STEPS.map((st, idx) => {
                  const xOff = (idx - 1.5) * 146;
                  const active = doraIdx === idx;
                  return (
                    <g
                      key={st.letter}
                      transform={`translate(${xOff}, 0)`}
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        setDoraAuto(false);
                        setDoraIdx(idx as DoraPhase);
                        setPacketT(0.5);
                        playSound("toggle");
                      }}
                    >
                      <rect
                        x={-66}
                        y={-15}
                        width={132}
                        height={32}
                        rx={16}
                        fill={active ? st.bg : "#f6ebd1"}
                        stroke={active ? st.border : "#1e1b18"}
                        strokeWidth={active ? 2.3 : 1.5}
                      />
                      <circle cx={-48} cy={1} r={9.5} fill={st.color} />
                      <text
                        x={-48}
                        y={4.5}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize={10}
                        fontWeight={800}
                        fontFamily="'Space Grotesk', sans-serif"
                      >
                        {st.letter}
                      </text>
                      <text
                        x={10}
                        y={4.5}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={10.2}
                        fontWeight={800}
                        fontFamily="'Space Grotesk', sans-serif"
                      >
                        {st.name}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Wireless DHCP Link Line + Moving DORA Packet Dot */}
              <line
                x1={s1PhoneLink[0]}
                y1={s1PhoneLink[1]}
                x2={s1RouterLink[0]}
                y2={s1RouterLink[1]}
                stroke="var(--ink, #1e1b18)"
                strokeWidth={2.6}
                strokeDasharray="7 5"
              />
              <circle
                cx={doraDotX}
                cy={doraDotY}
                r={12}
                fill={activeDora.color}
                opacity={0.28}
              />
              <circle
                cx={doraDotX}
                cy={doraDotY}
                r={6.5}
                fill={activeDora.color}
                stroke="#ffffff"
                strokeWidth={1.8}
              />

              {/* Active DORA Packet Callout Pill above the Link */}
              <g
                transform={`translate(${(s1PhoneLink[0] + s1RouterLink[0]) / 2}, ${(s1PhoneLink[1] + s1RouterLink[1]) / 2 - 28})`}
              >
                <rect
                  x={-132}
                  y={-14}
                  width={264}
                  height={28}
                  rx={14}
                  fill={activeDora.bg}
                  stroke={activeDora.border}
                  strokeWidth={2}
                />
                <text
                  x={0}
                  y={4}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={10}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  {activeDora.msg}
                </text>
              </g>

              {/* Router DHCP Server (192.168.1.1) & Joining Smartphone */}
              <IsoRouterStation
                ox={s1RouterPos[0]}
                oy={s1RouterPos[1]}
                title="DHCP Server"
                ipLabel="IP = 192.168.1.1"
                lcdTop="DHCP POOL /24"
                lcdBot=".2 TO .254"
                highlighted={doraIdx === 1 || doraIdx === 3}
                onPress={() => {
                  setDoraAuto(true);
                  playSound("process");
                }}
                clipId={`${clip}-s1r`}
              />
              <IsoSmartDeviceStation
                ox={s1PhonePos[0]}
                oy={s1PhonePos[1]}
                title="Smartphone"
                ipLabel={
                  doraIdx === 3 ? "IP = 192.168.1.2" : "Requesting DHCP..."
                }
                screenHeader={
                  doraIdx === 3 ? "● LEASE ACTIVE" : `STEP ${doraIdx + 1}: ${activeDora.name.toUpperCase()}`
                }
                screenSub={doraIdx === 3 ? "192.168.1.2" : "0.0.0.0"}
                highlighted={doraIdx === 3}
                onPress={() => {
                  setDoraAuto(false);
                  setDoraIdx(((doraIdx + 1) % 4) as DoraPhase);
                  playSound("toggle");
                }}
              />

              {/* Right-Side DHCP Lease Configuration Card */}
              <g transform="translate(385, 18)" className="animate-card-slide">
                <rect
                  x={3}
                  y={4}
                  width={350}
                  height={166}
                  rx={8}
                  fill="#1e1b18"
                  opacity={0.14}
                />
                <rect
                  x={0}
                  y={0}
                  width={350}
                  height={166}
                  rx={8}
                  fill="#f6ebd1"
                  stroke="#1e1b18"
                  strokeWidth={1.7}
                />
                <rect
                  x={14}
                  y={10}
                  width={322}
                  height={24}
                  rx={4.5}
                  fill={doraIdx === 3 ? "#86efac" : "#e7bfd7"}
                  stroke="#1e1b18"
                  strokeWidth={1}
                />
                <text
                  x={175}
                  y={26}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={10.8}
                  fontWeight={800}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  DHCP LEASE CONFIGURATION PACK
                </text>
                {[
                  ["Assigned Host IP:", "192.168.1.2 (Temporary Lease)"],
                  ["Subnet Mask:", "255.255.255.0 (/24)"],
                  ["Default Gateway:", "192.168.1.1 (Router LAN)"],
                  ["DNS Resolver:", "192.168.1.1 / ISP DNS"],
                ].map(([k, v], i) => (
                  <g key={k} transform={`translate(18, ${54 + i * 26})`}>
                    <text
                      x={0}
                      y={0}
                      fill="#57524a"
                      fontSize={9.6}
                      fontWeight={700}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      {k}
                    </text>
                    <text
                      x={314}
                      y={0}
                      textAnchor="end"
                      fill="#1e1b18"
                      fontSize={9.8}
                      fontWeight={800}
                      fontFamily="'DM Mono', monospace"
                    >
                      {v}
                    </text>
                  </g>
                ))}
              </g>
            </g>
          )}

          {/* =================================================================
              STEP 3 (stage === 2): LAN vs WAN & OFFLINE LOCAL COMMUNICATION
             ================================================================= */}
          {stage === 2 && (
            <g key="stage-2-lan-vs-wan">
              {/* Left LAN Isometric Zone */}
              <ellipse
                cx={-185}
                cy={165}
                rx={335}
                ry={175}
                fill="rgba(16, 185, 129, 0.08)"
                stroke="#10b981"
                strokeWidth={2.2}
                strokeDasharray="9 6"
              />
              <g transform="translate(-185, -35)">
                <rect
                  x={-145}
                  y={-14}
                  width={290}
                  height={28}
                  rx={14}
                  fill="#d1fae5"
                  stroke="#059669"
                  strokeWidth={1.8}
                />
                <text
                  x={0}
                  y={4}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={10.2}
                  fontWeight={800}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  LAN — Local Area Network (Home / Office / Lab)
                </text>
              </g>

              {/* Right WAN Isometric Zone */}
              <ellipse
                cx={525}
                cy={25}
                rx={210}
                ry={125}
                fill="rgba(99, 102, 241, 0.08)"
                stroke="#6366f1"
                strokeWidth={2.2}
                strokeDasharray="9 6"
              />
              <g transform="translate(525, -120)">
                <rect
                  x={-135}
                  y={-14}
                  width={270}
                  height={28}
                  rx={14}
                  fill="#e0e7ff"
                  stroke="#4f46e5"
                  strokeWidth={1.8}
                />
                <text
                  x={0}
                  y={4}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={10.2}
                  fontWeight={800}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  WAN — Wide Area Network (Global Internet)
                </text>
              </g>

              {/* WAN Uplink Cable (Router <-> WAN Internet) + Clickable Online/Offline Toggle */}
              <line
                x1={s2RtrC[0]}
                y1={s2RtrC[1]}
                x2={s2WanC[0]}
                y2={s2WanC[1]}
                stroke={wanOnline ? "#6366f1" : "#ef4444"}
                strokeWidth={3}
                strokeDasharray={wanOnline ? "none" : "8 7"}
              />
              {wanOnline && (
                <>
                  <circle
                    cx={wanDotX}
                    cy={wanDotY}
                    r={10}
                    fill="rgba(99, 102, 241, 0.3)"
                  />
                  <circle
                    cx={wanDotX}
                    cy={wanDotY}
                    r={5.5}
                    fill="#4f46e5"
                    stroke="#ffffff"
                    strokeWidth={1.6}
                  />
                </>
              )}

              {/* Interactive WAN Status Toggle Button on the WAN Link */}
              <g
                transform={`translate(${(s2RtrC[0] + s2WanC[0]) / 2}, ${(s2RtrC[1] + s2WanC[1]) / 2 - 22})`}
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setWanOnline((v) => !v);
                  playSound("toggle");
                }}
              >
                <rect
                  x={-118}
                  y={-14}
                  width={236}
                  height={28}
                  rx={14}
                  fill={wanOnline ? "#e0e7ff" : "#fee2e2"}
                  stroke={wanOnline ? "#4338ca" : "#dc2626"}
                  strokeWidth={2}
                />
                <text
                  x={0}
                  y={4}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={9.6}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  {wanOnline
                    ? "🌐 Internet UP (Click to Cut WAN)"
                    : "✕ Internet DOWN (Click to Restore)"}
                </text>
              </g>

              {/* Local LAN Cable & Uninterrupted Green Packet (Laptop .4 -> Printer .5) */}
              <line
                x1={s2LapC[0]}
                y1={s2LapC[1]}
                x2={s2PrnC[0]}
                y2={s2PrnC[1]}
                stroke="#10b981"
                strokeWidth={3.2}
              />
              <circle
                cx={lanDotX}
                cy={lanDotY}
                r={10.5}
                fill="rgba(16, 185, 129, 0.32)"
              />
              <circle
                cx={lanDotX}
                cy={lanDotY}
                r={5.8}
                fill="#10b981"
                stroke="#ffffff"
                strokeWidth={1.7}
              />

              {/* Hardware Stations */}
              <IsoServerRackStation
                ox={s2WanPos[0]}
                oy={s2WanPos[1]}
                title="The Internet"
                ipLabel="WAN (Cities/World)"
                badgeText="WAN"
                lcdTop={wanOnline ? "WAN ONLINE" : "LINK OFFLINE"}
                lcdBot="GLOBAL ISP"
                highlighted={wanOnline}
                onPress={() => {
                  setWanOnline((v) => !v);
                  playSound("toggle");
                }}
              />
              <IsoRouterStation
                ox={s2RouterPos[0]}
                oy={s2RouterPos[1]}
                title="Home Router"
                ipLabel="IP = 192.168.1.1"
                lcdTop="LAN GATEWAY"
                lcdBot={wanOnline ? "WAN + LAN OK" : "LAN ONLY OK"}
                highlighted={!wanOnline}
                onPress={() => {
                  setWanOnline((v) => !v);
                  playSound("toggle");
                }}
                clipId={`${clip}-s2r`}
              />
              <IsoLaptopStation
                ox={s2LaptopPos[0]}
                oy={s2LaptopPos[1]}
                title="Laptop"
                ipLabel="IP = 192.168.1.4"
                screenBadge="PRINT -> .1.5"
                highlighted
                clipId={`${clip}-s2l`}
              />
              <IsoPrinterMiniStation
                ox={s2PrinterPos[0]}
                oy={s2PrinterPos[1]}
                title="LAN Printer"
                ipLabel="IP = 192.168.1.5"
                highlighted
              />

              {/* Bottom-Right Proof Banner */}
              <g transform="translate(325, 195)" className="animate-card-slide">
                <rect
                  x={3}
                  y={4}
                  width={410}
                  height={76}
                  rx={8}
                  fill="#1e1b18"
                  opacity={0.14}
                />
                <rect
                  x={0}
                  y={0}
                  width={410}
                  height={76}
                  rx={8}
                  fill="#f6ebd1"
                  stroke="#1e1b18"
                  strokeWidth={1.7}
                />
                <rect
                  x={14}
                  y={10}
                  width={382}
                  height={22}
                  rx={4.5}
                  fill="#d1fae5"
                  stroke="#059669"
                  strokeWidth={1}
                />
                <text
                  x={205}
                  y={25}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={10.5}
                  fontWeight={800}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  LOCAL LAN WORKS EVEN WITHOUT INTERNET!
                </text>
                <text
                  x={205}
                  y={54}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={10}
                  fontWeight={700}
                  fontFamily="'DM Mono', monospace"
                >
                  {wanOnline
                    ? "Try clicking the WAN link above to disconnect Internet!"
                    : "WAN is OFF — yet Laptop (.4) still prints to Printer (.5)!"}
                </text>
              </g>
            </g>
          )}

          {/* =================================================================
              STEP 4 (stage === 3): NETWORK PORTION vs HOST PORTION & CIDR /24
             ================================================================= */}
          {stage === 3 && (
            <g key="stage-3-cidr-24-octets">
              {/* Top CIDR Slash Notation Banner */}
              <g transform="translate(215, -55)">
                <rect
                  x={-155}
                  y={-17}
                  width={310}
                  height={36}
                  rx={18}
                  fill="#1e1b18"
                  opacity={0.14}
                />
                <rect
                  x={-155}
                  y={-19}
                  width={310}
                  height={36}
                  rx={18}
                  fill="#f8e8bf"
                  stroke="#1e1b18"
                  strokeWidth={1.9}
                />
                <text
                  x={0}
                  y={4}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={13}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  {`CIDR: 192.168.1.${curHostSample.val} / 24`}
                </text>
              </g>

              {/* Elbow Arrows from each of the 4 Cuboids to Network/Host Portion Binary Rows */}
              {S3_CUBOIDS.map((_, idx) => {
                const [sx, sy] = S3_TOP_CENTERS[idx];
                const isNet = idx < 3;
                const rowY = 55 + idx * 44;
                const labelX = 560;
                const binX = 745;
                const octVal = s3Octets[idx];

                return (
                  <g key={`s3-row-${idx}`}>
                    <path
                      d={`M ${sx} ${sy - 2} L ${sx} ${rowY} L ${labelX - 66} ${rowY}`}
                      fill="none"
                      stroke={isNet ? "#2563eb" : "#059669"}
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      className="animate-draw-arrow"
                    />
                    <g transform={`translate(${labelX}, ${rowY})`}>
                      <rect
                        x={-62}
                        y={-14}
                        width={124}
                        height={28}
                        rx={14}
                        fill={isNet ? "#dbeafe" : "#d1fae5"}
                        stroke={isNet ? "#2563eb" : "#059669"}
                        strokeWidth={1.8}
                      />
                      <text
                        x={0}
                        y={-2}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={8.2}
                        fontWeight={800}
                        fontFamily="'Space Grotesk', sans-serif"
                      >
                        {isNet ? `Network Octet ${idx + 1}` : "Host Octet 4"}
                      </text>
                      <text
                        x={0}
                        y={8.5}
                        textAnchor="middle"
                        fill="#4a433b"
                        fontSize={7.5}
                        fontWeight={700}
                        fontFamily="'DM Mono', monospace"
                      >
                        {isNet ? "8 Fixed Bits" : "8 Host Bits"}
                      </text>
                    </g>

                    <line
                      x1={labelX + 64}
                      y1={rowY}
                      x2={binX - 60}
                      y2={rowY}
                      stroke={isNet ? "#2563eb" : "#059669"}
                      strokeWidth={2}
                    />
                    <g transform={`translate(${binX}, ${rowY})`}>
                      <rect
                        x={-58}
                        y={-13.5}
                        width={116}
                        height={27}
                        rx={13.5}
                        fill={isNet ? "#eff6ff" : "#ecfdf5"}
                        stroke={isNet ? "#2563eb" : "#059669"}
                        strokeWidth={1.8}
                      />
                      <text
                        x={0}
                        y={4}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={10.8}
                        fontWeight={800}
                        letterSpacing="0.07em"
                        fontFamily="'DM Mono', monospace"
                      >
                        {to8BitBinary(octVal)}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* 4 Isometric 3D Octet Cuboids (First 3 = Constant Network 192.168.1, 4th = Clickable Host) */}
              {S3_CUBOIDS.map((cuboid, idx) => {
                const isNet = idx < 3;
                const val = s3Octets[idx];
                return (
                  <g
                    key={`s3-cub-${idx}`}
                    className="animate-cuboid-drop"
                    style={{ animationDelay: `${idx * 100}ms` }}
                  >
                    <Press
                      label={
                        isNet
                          ? `Constant Network Octet ${idx + 1}: ${val}`
                          : `Click to cycle Host Octet (.1, .2, .3, .5, .10)`
                      }
                      onPress={() => {
                        setSampleHostOctetIdx(
                          (i) => (i + 1) % SAMPLE_HOST_OCTETS.length,
                        );
                        playSound("toggle");
                      }}
                      data-hot={!isNet}
                      className={isNet ? "octet-cuboid-0" : "octet-cuboid-1"}
                    >
                      <g>
                        <Box
                          x={cuboid.x}
                          y={cuboid.y}
                          z={isNet ? 0 : 5}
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
                                fontSize={17}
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

              {/* Bottom Portion Labels under the Cuboids */}
              <g transform="translate(82, 290)">
                <rect
                  x={-185}
                  y={-16}
                  width={370}
                  height={34}
                  rx={10}
                  fill="#dbeafe"
                  stroke="#1d4ed8"
                  strokeWidth={1.8}
                />
                <text
                  x={0}
                  y={4.5}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={10.2}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  NETWORK PORTION = 24 Bits (Constant: 192.168.1)
                </text>
              </g>

              <g
                transform="translate(260, 346)"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setSampleHostOctetIdx(
                    (i) => (i + 1) % SAMPLE_HOST_OCTETS.length,
                  );
                  playSound("toggle");
                }}
              >
                <rect
                  x={-175}
                  y={-16}
                  width={350}
                  height={34}
                  rx={10}
                  fill="#d1fae5"
                  stroke="#059669"
                  strokeWidth={1.8}
                />
                <text
                  x={0}
                  y={4.5}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={10}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  {`HOST = 8 Bits (32−24) · ${curHostSample.role} [Click to cycle]`}
                </text>
              </g>

              {/* Right Summary Card: /24 Prefix Math */}
              <g transform="translate(825, 65)" className="animate-card-slide">
                <rect
                  x={3}
                  y={4}
                  width={235}
                  height={138}
                  rx={8}
                  fill="#1e1b18"
                  opacity={0.14}
                />
                <rect
                  x={0}
                  y={0}
                  width={235}
                  height={138}
                  rx={8}
                  fill="#f6ebd1"
                  stroke="#1e1b18"
                  strokeWidth={1.7}
                />
                <rect
                  x={12}
                  y={10}
                  width={211}
                  height={22}
                  rx={4.5}
                  fill="#e7bfd7"
                  stroke="#c59ab4"
                  strokeWidth={1}
                />
                <text
                  x={117.5}
                  y={25}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={10.5}
                  fontWeight={800}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  CIDR /24 BREAKDOWN
                </text>
                <text
                  x={117.5}
                  y={54}
                  textAnchor="middle"
                  fill="#2563eb"
                  fontSize={11}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  Network = 24 bits
                </text>
                <text
                  x={117.5}
                  y={78}
                  textAnchor="middle"
                  fill="#059669"
                  fontSize={11}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  Host = 32 − 24 = 8 bits
                </text>
                <text
                  x={117.5}
                  y={104}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={11}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  Total = 32 bits (IPv4)
                </text>
                <text
                  x={117.5}
                  y={124}
                  textAnchor="middle"
                  fill="#6e675b"
                  fontSize={8.5}
                  fontWeight={700}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  Prefix range: /0 to /32
                </text>
              </g>
            </g>
          )}

          {/* =================================================================
              STEP 5 (stage === 4): HOST CALCULATION FORMULA (2^h - 2) /24 vs /16
             ================================================================= */}
          {stage === 4 && (
            <g key="stage-4-host-math">
              {/* Interactive Toggle Pills: Compare 192.168.1.0/24 vs 192.168.1.0/16 */}
              <g transform="translate(200, -115)">
                {(["24", "16"] as const).map((mode, idx) => {
                  const active = calcMode === mode;
                  const xOff = idx === 0 ? -150 : 150;
                  return (
                    <g
                      key={mode}
                      transform={`translate(${xOff}, 0)`}
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        setCalcMode(mode);
                        playSound("toggle");
                      }}
                    >
                      <rect
                        x={-135}
                        y={-17}
                        width={270}
                        height={34}
                        rx={17}
                        fill={active ? "#f8e8bf" : "#f6ebd1"}
                        stroke="#1e1b18"
                        strokeWidth={active ? 2.4 : 1.5}
                      />
                      <text
                        x={0}
                        y={4.5}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={11.5}
                        fontWeight={800}
                        fontFamily="'DM Mono', monospace"
                      >
                        {mode === "24"
                          ? "● Example A: 192.168.1.0 / 24"
                          : "● Example B: 192.168.1.0 / 16"}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* 5 Isometric 3D Address Range Cuboids showing Reserved .0, Usable Range, and Reserved .255 */}
              {[
                {
                  label: calcMode === "24" ? ".0" : ".0.0",
                  tag: "Network ID",
                  sub: "Reserved #1",
                  cls: "octet-cuboid-2",
                  hot: false,
                },
                {
                  label: calcMode === "24" ? ".1" : ".0.1",
                  tag: "First Usable",
                  sub: "Router / Host",
                  cls: "octet-cuboid-1",
                  hot: true,
                },
                {
                  label: calcMode === "24" ? ".2–.253" : "65,534",
                  tag: "Usable Pool",
                  sub: calcMode === "24" ? "254 Hosts" : "Usable Hosts",
                  cls: "octet-cuboid-0",
                  hot: true,
                },
                {
                  label: calcMode === "24" ? ".254" : ".255.254",
                  tag: "Last Usable",
                  sub: "Valid Host",
                  cls: "octet-cuboid-1",
                  hot: true,
                },
                {
                  label: calcMode === "24" ? ".255" : ".255.255",
                  tag: "Broadcast",
                  sub: "Reserved #2",
                  cls: "octet-cuboid-3",
                  hot: false,
                },
              ].map((slot, idx) => {
                const cx = -30 + idx * 82;
                const cy = 155 - idx * 14;
                const [tx, ty] = project(cx + 32, cy + 32, 18);
                return (
                  <g key={slot.tag} className="animate-cuboid-drop">
                    <Press
                      label={`${slot.tag}: ${slot.label}`}
                      onPress={() => playSound("tick")}
                      data-hot={slot.hot}
                      className={slot.cls}
                    >
                      <g>
                        <Box
                          x={cx}
                          y={cy}
                          z={slot.hot ? 4 : 0}
                          w={66}
                          d={66}
                          h={16}
                          r={9}
                          top={
                            <text
                              x={33}
                              y={38}
                              textAnchor="middle"
                              fill="#111827"
                              fontSize={10.5}
                              fontWeight={800}
                              fontFamily="'DM Mono', monospace"
                            >
                              {slot.label}
                            </text>
                          }
                        />
                      </g>
                    </Press>
                    <g transform={`translate(${tx}, ${ty - 34})`}>
                      <rect
                        x={-48}
                        y={-18}
                        width={96}
                        height={28}
                        rx={8}
                        fill={slot.hot ? "#d1fae5" : "#fee2e2"}
                        stroke={slot.hot ? "#059669" : "#dc2626"}
                        strokeWidth={1.5}
                      />
                      <text
                        x={0}
                        y={-5}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={8.2}
                        fontWeight={800}
                        fontFamily="'Space Grotesk', sans-serif"
                      >
                        {slot.tag}
                      </text>
                      <text
                        x={0}
                        y={5.5}
                        textAnchor="middle"
                        fill="#4a433b"
                        fontSize={7.2}
                        fontWeight={700}
                        fontFamily="'DM Mono', monospace"
                      >
                        {slot.sub}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Two Side-by-Side Signature Formula Cards Below */}
              <g transform="translate(-365, 225)" className="animate-card-slide">
                <rect
                  x={3}
                  y={4}
                  width={545}
                  height={132}
                  rx={8}
                  fill="#1e1b18"
                  opacity={0.14}
                />
                <rect
                  x={0}
                  y={0}
                  width={545}
                  height={132}
                  rx={8}
                  fill="#f6ebd1"
                  stroke="#1e1b18"
                  strokeWidth={1.7}
                />
                <rect
                  x={14}
                  y={10}
                  width={517}
                  height={23}
                  rx={4.5}
                  fill="#e7bfd7"
                  stroke="#c59ab4"
                  strokeWidth={1}
                />
                <text
                  x={272.5}
                  y={25.5}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={10.8}
                  fontWeight={800}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  {calcMode === "24"
                    ? "STEP-BY-STEP FORMULA FOR /24 (254 USABLE HOSTS)"
                    : "STEP-BY-STEP FORMULA FOR /16 (65,534 USABLE HOSTS)"}
                </text>
                <text
                  x={272.5}
                  y={55}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={11.5}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  {calcMode === "24"
                    ? "1) Host bits = 32 − 24 = 8 bits   |   2) Total = 2^8 = 256"
                    : "1) Host bits = 32 − 16 = 16 bits  |   2) Total = 2^16 = 65,536"}
                </text>
                <text
                  x={272.5}
                  y={84}
                  textAnchor="middle"
                  fill="#059669"
                  fontSize={12.5}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  {calcMode === "24"
                    ? "3) Usable Host Addresses = 2^8 − 2 = 256 − 2 = 254"
                    : "3) Usable Host Addresses = 2^16 − 2 = 65,536 − 2 = 65,534"}
                </text>
                <text
                  x={272.5}
                  y={112}
                  textAnchor="middle"
                  fill="#b91c1c"
                  fontSize={9.6}
                  fontWeight={700}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  Why − 2? Subtract Network Address (1st) and Broadcast Address (last)!
                </text>
              </g>

              <g transform="translate(210, 225)" className="animate-card-slide">
                <rect
                  x={3}
                  y={4}
                  width={560}
                  height={132}
                  rx={8}
                  fill="#1e1b18"
                  opacity={0.14}
                />
                <rect
                  x={0}
                  y={0}
                  width={560}
                  height={132}
                  rx={8}
                  fill="#f6ebd1"
                  stroke="#1e1b18"
                  strokeWidth={1.7}
                />
                <rect
                  x={14}
                  y={10}
                  width={532}
                  height={23}
                  rx={4.5}
                  fill="#dbeafe"
                  stroke="#93c5fd"
                  strokeWidth={1}
                />
                <text
                  x={280}
                  y={25.5}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={10.8}
                  fontWeight={800}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  KEY RULE: SMALLER PREFIX = LARGER NETWORK!
                </text>
                <text
                  x={280}
                  y={58}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={11}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  /16 → 16 Net bits · 16 Host bits → 65,534 Usable Hosts
                </text>
                <text
                  x={280}
                  y={86}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={11}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  /24 → 24 Net bits ·  8 Host bits →    254 Usable Hosts
                </text>
                <text
                  x={280}
                  y={113}
                  textAnchor="middle"
                  fill="#4a433b"
                  fontSize={9.6}
                  fontWeight={700}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  Usable /24 range: 192.168.1.1 to 192.168.1.254 (.0 & .255 reserved)
                </text>
              </g>
            </g>
          )}

          {/* =================================================================
              STEP 6 (stage === 5): COMMON CIDR PREFIXES (/8–/30) & /0 DEFAULT ROUTE
             ================================================================= */}
          {stage === 5 && (
            <g key="stage-5-common-prefixes">
              {/* Interactive 10-Button Prefix Bar (/0, /8, /16, /24 .. /30) */}
              <g transform="translate(200, -125)">
                {CIDR_PREFIX_TABLE.map((entry, idx) => {
                  const xOff = (idx - 4.5) * 114;
                  const active = selectedPrefixIdx === idx;
                  return (
                    <g
                      key={entry.cidr}
                      transform={`translate(${xOff}, 0)`}
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        setSelectedPrefixIdx(idx);
                        playSound("toggle");
                      }}
                    >
                      <rect
                        x={-51}
                        y={-16}
                        width={102}
                        height={32}
                        rx={12}
                        fill={
                          active
                            ? entry.prefix === 0
                              ? "#fef3c7"
                              : "#dbeafe"
                            : "#f6ebd1"
                        }
                        stroke={active ? "#1d4ed8" : "#1e1b18"}
                        strokeWidth={active ? 2.4 : 1.5}
                      />
                      <text
                        x={0}
                        y={4.5}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={11.5}
                        fontWeight={800}
                        fontFamily="'DM Mono', monospace"
                      >
                        {entry.cidr}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* 32-Bit Visual Bit Strip (Blue = Network Prefix `1`s, Mint = Host `0`s) */}
              <g transform="translate(-380, -58)">
                <rect
                  x={-12}
                  y={-22}
                  width={1160}
                  height={56}
                  rx={10}
                  fill="#f6ebd1"
                  stroke="#1e1b18"
                  strokeWidth={1.6}
                />
                {Array.from({ length: 32 }, (_, bitIdx) => {
                  const isNetBit = bitIdx < activePrefix.netBits;
                  const octGap = Math.floor(bitIdx / 8) * 18;
                  const bx = 6 + bitIdx * 33.5 + octGap;
                  return (
                    <g key={bitIdx} transform={`translate(${bx}, -11)`}>
                      <rect
                        x={0}
                        y={0}
                        width={29}
                        height={34}
                        rx={5}
                        fill={isNetBit ? "#3b82f6" : "#bbf7d0"}
                        stroke="#1e1b18"
                        strokeWidth={1.2}
                      />
                      <text
                        x={14.5}
                        y={21.5}
                        textAnchor="middle"
                        fill={isNetBit ? "#ffffff" : "#14532d"}
                        fontSize={11.5}
                        fontWeight={800}
                        fontFamily="'DM Mono', monospace"
                      >
                        {isNetBit ? "1" : "0"}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* 4 Isometric Subnet Mask Octet Cuboids on Left */}
              {S5_MASK_CUBOIDS.map((cub, idx) => {
                const mVal = activePrefix.maskOctets[idx];
                const cls =
                  mVal === 255
                    ? "octet-cuboid-0"
                    : mVal === 0
                      ? "octet-cuboid-1"
                      : "octet-cuboid-3";
                return (
                  <g key={`s5-mc-${idx}`} className={cls}>
                    <Box
                      x={cub.x}
                      y={cub.y}
                      z={mVal > 0 ? 4 : 0}
                      w={cub.w}
                      d={cub.d}
                      h={cub.h}
                      r={8}
                      top={
                        <text
                          x={cub.w / 2}
                          y={cub.d / 2 + 5}
                          textAnchor="middle"
                          fill="#111827"
                          fontSize={15}
                          fontWeight={800}
                          fontFamily="'Space Grotesk', sans-serif"
                        >
                          {mVal}
                        </text>
                      }
                    />
                  </g>
                );
              })}

              {/* Detailed Prefix Inspector Card on Right */}
              <g transform="translate(215, 45)" className="animate-card-slide">
                <rect
                  x={3}
                  y={4}
                  width={565}
                  height={195}
                  rx={10}
                  fill="#1e1b18"
                  opacity={0.14}
                />
                <rect
                  x={0}
                  y={0}
                  width={565}
                  height={195}
                  rx={10}
                  fill="#f6ebd1"
                  stroke="#1e1b18"
                  strokeWidth={1.8}
                />
                <rect
                  x={14}
                  y={12}
                  width={537}
                  height={26}
                  rx={5}
                  fill={activePrefix.prefix === 0 ? "#fde68a" : "#e7bfd7"}
                  stroke="#1e1b18"
                  strokeWidth={1}
                />
                <text
                  x={282.5}
                  y={29}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={11.5}
                  fontWeight={800}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  {activePrefix.prefix === 0
                    ? "SPECIAL PREFIX: 0.0.0.0/0 — THE DEFAULT ROUTE"
                    : `CIDR ${activePrefix.cidr} · SUBNET MASK ${activePrefix.mask}`}
                </text>

                <text
                  x={24}
                  y={64}
                  fill="#2563eb"
                  fontSize={11.5}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  {`Network Bits (1s): ${activePrefix.netBits} bits`}
                </text>
                <text
                  x={310}
                  y={64}
                  fill="#059669"
                  fontSize={11.5}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  {`Host Bits (0s): ${activePrefix.hostBits} bits`}
                </text>

                <text
                  x={24}
                  y={96}
                  fill="#1e1b18"
                  fontSize={11.5}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  {`Total IPv4 Addresses: ${activePrefix.totalStr}`}
                </text>
                <text
                  x={24}
                  y={126}
                  fill="#059669"
                  fontSize={12}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  {`Usable Host Addresses: ${activePrefix.usableStr}`}
                </text>

                <rect
                  x={16}
                  y={144}
                  width={533}
                  height={36}
                  rx={6}
                  fill="#ffffff"
                  stroke="#dcd3c2"
                  strokeWidth={1.2}
                />
                <text
                  x={282.5}
                  y={166}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={10}
                  fontWeight={700}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  {activePrefix.note}
                </text>
              </g>
            </g>
          )}

          {/* =================================================================
              STEP 7 (stage === 6): CLOUD VPC SUBNETTING (10.0.0.0/16 -> 3 × /24)
             ================================================================= */}
          {stage === 6 && (
            <g key="stage-6-cloud-vpc">
              {/* Outer Cloud VPC 10.0.0.0/16 Isometric Boundary */}
              <ellipse
                cx={115}
                cy={125}
                rx={555}
                ry={225}
                fill="rgba(59, 130, 246, 0.05)"
                stroke="#2563eb"
                strokeWidth={2.4}
                strokeDasharray="12 7"
              />
              <g transform="translate(115, -132)">
                <rect
                  x={-235}
                  y={-16}
                  width={470}
                  height={34}
                  rx={17}
                  fill="#dbeafe"
                  stroke="#1e1b18"
                  strokeWidth={1.9}
                />
                <text
                  x={0}
                  y={5}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={11.5}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  CLOUD VPC: 10.0.0.0/16 (65,536 Total IPv4 Addresses)
                </text>
              </g>

              {/* Tier-to-Tier Cables + Flowing Cloud Request Packet */}
              <line
                x1={s6PubC[0]}
                y1={s6PubC[1]}
                x2={s6AppL[0]}
                y2={s6AppL[1]}
                stroke="var(--ink, #1e1b18)"
                strokeWidth={2.8}
              />
              <line
                x1={s6AppR[0]}
                y1={s6AppR[1]}
                x2={s6DbL[0]}
                y2={s6DbL[1]}
                stroke="var(--ink, #1e1b18)"
                strokeWidth={2.8}
              />
              <circle
                cx={vpcDotX}
                cy={vpcDotY}
                r={11}
                fill="rgba(37, 99, 235, 0.3)"
              />
              <circle
                cx={vpcDotX}
                cy={vpcDotY}
                r={5.8}
                fill="#2563eb"
                stroke="#ffffff"
                strokeWidth={1.7}
              />

              {/* Subnet 1: Public Subnet 10.0.1.0/24 */}
              <IsoRouterStation
                ox={s6PubPos[0]}
                oy={s6PubPos[1]}
                title="Public Subnet"
                ipLabel="10.0.1.0/24"
                lcdTop="PUBLIC TIER"
                lcdBot="10.0.1.0/24"
                highlighted={selectedVpcTier === 0}
                onPress={() => {
                  setSelectedVpcTier(0);
                  playSound("toggle");
                }}
                clipId={`${clip}-s6pub`}
              />

              {/* Subnet 2: Application Subnet 10.0.2.0/24 */}
              <IsoLaptopStation
                ox={s6AppPos[0]}
                oy={s6AppPos[1]}
                title="App Subnet"
                ipLabel="10.0.2.0/24"
                screenBadge="APP 10.0.2.10"
                highlighted={selectedVpcTier === 1}
                onPress={() => {
                  setSelectedVpcTier(1);
                  playSound("toggle");
                }}
                clipId={`${clip}-s6app`}
              />

              {/* Subnet 3: Database Subnet 10.0.3.0/24 */}
              <IsoServerRackStation
                ox={s6DbPos[0]}
                oy={s6DbPos[1]}
                title="DB Subnet"
                ipLabel="10.0.3.0/24"
                badgeText="DB"
                lcdTop="PRIVATE DB"
                lcdBot="10.0.3.20"
                highlighted={selectedVpcTier === 2}
                onPress={() => {
                  setSelectedVpcTier(2);
                  playSound("toggle");
                }}
              />

              {/* Bottom 3-Tier Cloud Summary Strip */}
              <g transform="translate(-310, 275)" className="animate-card-slide">
                {[
                  {
                    tier: "1. Public Subnet",
                    cidr: "10.0.1.0/24",
                    desc: "Internet-facing Load Balancers",
                    bg: "#dbeafe",
                  },
                  {
                    tier: "2. Application Subnet",
                    cidr: "10.0.2.0/24",
                    desc: "Private Backend App Servers",
                    bg: "#d1fae5",
                  },
                  {
                    tier: "3. Database Subnet",
                    cidr: "10.0.3.0/24",
                    desc: "Isolated Database Cluster",
                    bg: "#fae5b2",
                  },
                ].map((item, idx) => (
                  <g
                    key={item.cidr}
                    transform={`translate(${idx * 295}, 0)`}
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      setSelectedVpcTier(idx as 0 | 1 | 2);
                      playSound("toggle");
                    }}
                  >
                    <rect
                      x={0}
                      y={0}
                      width={278}
                      height={78}
                      rx={8}
                      fill="#f6ebd1"
                      stroke={selectedVpcTier === idx ? "#2563eb" : "#1e1b18"}
                      strokeWidth={selectedVpcTier === idx ? 2.4 : 1.6}
                    />
                    <rect
                      x={10}
                      y={8}
                      width={258}
                      height={22}
                      rx={4.5}
                      fill={item.bg}
                      stroke="#1e1b18"
                      strokeWidth={0.9}
                    />
                    <text
                      x={139}
                      y={23}
                      textAnchor="middle"
                      fill="#1e1b18"
                      fontSize={9.8}
                      fontWeight={800}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      {`${item.tier} · ${item.cidr}`}
                    </text>
                    <text
                      x={139}
                      y={50}
                      textAnchor="middle"
                      fill="#1e1b18"
                      fontSize={9.5}
                      fontWeight={700}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      {item.desc}
                    </text>
                    <text
                      x={139}
                      y={67}
                      textAnchor="middle"
                      fill="#059669"
                      fontSize={8.5}
                      fontWeight={800}
                      fontFamily="'DM Mono', monospace"
                    >
                      254 Usable Hosts (2^8 − 2)
                    </text>
                  </g>
                ))}
              </g>
            </g>
          )}

          <Cursor at={[0, 0, 0]} phase={demo.phase} />
        </g>
      </Plate>
    </div>
  );
}
