import { type CSSProperties, useEffect, useId, useRef, useState } from "react";
import {
  Box,
  Cursor,
  curve,
  front,
  Glow,
  Plate,
  Press,
  path,
  playSound,
  project,
  Ripple,
  Signal,
  useDemoTap,
  type Vec3,
} from "react-isokit";
import "@/components/ui/checkout-till-utils/checkout-till.css";
import {
  IsoGridBackground,
  useInteractiveSvgCamera,
} from "@/lib/use-interactive-svg-camera";

export type LanStage = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export const GATEWAY_INFO = {
  title: "Default Gateway",
  ip: "192.168.142.1",
  cidr: "/24",
  subnetMask: "255.255.255.0",
  networkPrefix: "192.168.142",
  hostOctet: ".1",
};

export const HOST_1_LAPTOP = {
  title: "Host - 1",
  ip: "192.168.142.2",
  networkPrefix: "192.168.142",
  hostOctet: ".2",
};

export const HOST_2_PRINTER = {
  title: "Host - 2",
  ip: "192.168.142.3",
  networkPrefix: "192.168.142",
  hostOctet: ".3",
};

export const HOST_3_PC = {
  title: "Host - 3",
  ip: "192.168.142.4",
  networkPrefix: "192.168.142",
  hostOctet: ".4",
};

export const HOST_4_LAPTOP2 = {
  title: "Host - 4",
  ip: "192.168.142.5",
  networkPrefix: "192.168.142",
  hostOctet: ".5",
};

export const HOST_5_PHONE = {
  title: "Host - 5",
  ip: "192.168.142.6",
  networkPrefix: "192.168.142",
  hostOctet: ".6",
};

export const LAN_SWITCH_INFO = {
  title: "Switch",
  subtitle: "8-PORT GIGABIT LAN SWITCH",
  ports: 8,
};

/* ============================================================================
   1. CENTRAL WI-FI ROUTER (DEFAULT GATEWAY · 192.168.142.1)
      Centered at (0, 0)
   ============================================================================ */
const R_BASE = { x: 0, y: 0, z: 0, w: 176, d: 148, h: 9 };

const R_FOOT_BL = { x: 24, y: 20, z: R_BASE.h, w: 18, d: 14, h: 4 };
const R_FOOT_BR = { x: 134, y: 20, z: R_BASE.h, w: 18, d: 14, h: 4 };
const R_FOOT_FL = { x: 24, y: 68, z: R_BASE.h, w: 18, d: 14, h: 4 };
const R_FOOT_FR = { x: 134, y: 68, z: R_BASE.h, w: 18, d: 14, h: 4 };

const R_BODY = {
  x: 18,
  y: 16,
  z: R_BASE.h + 4,
  w: 140,
  d: 68,
  h: 20,
};
const R_TOP_DECK = {
  x: 20,
  y: 18,
  z: R_BODY.z + R_BODY.h,
  w: 136,
  d: 64,
  h: 6,
};

const R_ANT_L_BASE = {
  x: 28,
  y: 8,
  z: R_BODY.z + 8,
  w: 12,
  d: 12,
  h: 10,
};
const R_ANT_L_MAST = {
  x: 30,
  y: 10,
  z: R_ANT_L_BASE.z + R_ANT_L_BASE.h,
  w: 8,
  d: 8,
  h: 58,
};

const R_ANT_R_BASE = {
  x: 136,
  y: 8,
  z: R_BODY.z + 8,
  w: 12,
  d: 12,
  h: 10,
};
const R_ANT_R_MAST = {
  x: 138,
  y: 10,
  z: R_ANT_R_BASE.z + R_ANT_R_BASE.h,
  w: 8,
  d: 8,
  h: 58,
};

const R_KEY = {
  x: 116,
  y: 104,
  z: R_BASE.h,
  w: 48,
  d: 24,
  h: 5.5,
};
const R_KEY_TOP: Vec3 = [
  R_KEY.x + R_KEY.w / 2,
  R_KEY.y + R_KEY.d / 2,
  R_KEY.z + R_KEY.h,
];

/* ============================================================================
   2. HOST - 1 LAPTOP (Exact Chapter 1 Laptop from security-key.tsx!)
      Top-Right of Router: (LX = 240, LY = -235)
   ============================================================================ */
const LX = 240;
const LY = -235;

const L_BASE = { x: LX, y: LY, z: 0, w: 184, d: 142, h: 8 };
const L_DECK = { x: LX + 14, y: LY + 16, z: L_BASE.h, w: 104, d: 70, h: 7 };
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
  y: LY + 50,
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
   3. HOST - 2 NETWORK PRINTER & CHECKOUT TILL (Exact geometry from checkout-till.tsx!)
      Placed directly below the Router on screen: (PX = 235, PY = 215)
   ============================================================================ */
const PX = 235;
const PY = 215;

const P_BASE = { x: PX, y: PY, z: 0, w: 184, d: 166, h: 8 };
const P_DRAWER = { x: PX + 8, y: PY + 26, z: P_BASE.h, w: 96, d: 78, h: 20 };
const P_NECK = {
  x: PX + 46,
  y: PY + 30,
  z: P_DRAWER.z + P_DRAWER.h,
  w: 20,
  d: 8,
  h: 10,
};
const P_DISPLAY = {
  x: PX + 18,
  y: PY + 28,
  z: P_NECK.z + P_NECK.h,
  w: 76,
  d: 12,
  h: 32,
};
const P_KEYBED = {
  x: PX + 12,
  y: PY + 46,
  z: P_DRAWER.z + P_DRAWER.h,
  w: 88,
  d: 48,
  h: 6,
};
const P_KEY_DIM = { w: 11, d: 9, h: 3 };
const P_LABELS = [
  ["7", "8", "9", "−"],
  ["4", "5", "6", "+"],
  ["1", "2", "3", "0"],
] as const;
const P_KEYS = P_LABELS.flatMap((row, r) =>
  row.map((label, c) => ({
    label,
    x: P_KEYBED.x + 6 + c * 13,
    y: P_KEYBED.y + 7 + r * 12,
    z: P_KEYBED.z + P_KEYBED.h,
    ...P_KEY_DIM,
  })),
);
const P_TOTAL = {
  x: P_KEYBED.x + 60,
  y: P_KEYBED.y + 7,
  z: P_KEYBED.z + P_KEYBED.h,
  w: 23,
  d: 33,
  h: 5,
};
const P_JACK = {
  x: P_DRAWER.x + P_DRAWER.w,
  y: PY + 82,
  z: 13,
  w: 3,
  d: 6,
  h: 6,
};
const P_PRINTER = { x: PX + 122, y: PY + 18, z: P_BASE.h, w: 48, d: 54, h: 22 };
const P_LID = {
  x: PX + 125,
  y: PY + 21,
  z: P_PRINTER.z + P_PRINTER.h,
  w: 42,
  d: 30,
  h: 6,
};
const P_SLOT = { x: 8, y: 36.5, w: 32, d: 2.5 };
const P_PAPER = {
  x: P_PRINTER.x + 10,
  y: P_PRINTER.y + P_SLOT.y + P_SLOT.d / 2,
  z: P_PRINTER.z + P_PRINTER.h,
  w: 28,
};
const P_CABLE = curve(
  [P_JACK.x + P_JACK.w, P_JACK.y + 3, P_JACK.z + 3],
  [P_JACK.x + 14, P_JACK.y + 3, P_JACK.z - 1],
  [PX + 126, PY + 80, P_BASE.h + 0.6],
  [PX + 134, PY + 52, P_BASE.h + 0.6],
  32,
);

const ROLL_WINDOW = { x: 37, y: 11, r: 7.4 };
const ROLL = { paper: 5.8, core: 2.2 };
const SPOKES = [0, 120, 240]
  .map((deg) => {
    const a = (deg * Math.PI) / 180;
    return `M${(Math.cos(a) * ROLL.core).toFixed(3)} ${(Math.sin(a) * ROLL.core).toFixed(3)}L${(Math.cos(a) * (ROLL.paper - 1.2)).toFixed(3)} ${(Math.sin(a) * (ROLL.paper - 1.2)).toFixed(3)}`;
  })
  .join("");

type PrintJob = { id: string; items: number; total: string };
const PRINT_JOBS: readonly PrintJob[] = [
  { id: "0412", items: 4, total: ".142.3 OK" },
  { id: "0413", items: 3, total: "LAN /24" },
  { id: "0414", items: 4, total: "€18.40" },
];
const heightOfJob = (job: PrintJob) => 26 + 5 * job.items;
const tornTop = (h: number, w: number) =>
  `M0 0V${-h + 1.2}${"l1.75 -1.2l1.75 1.2".repeat(Math.round(w / 3.5))}V0Z`;

function ReceiptSheet({ job, clip }: { job: PrintJob; clip: string }) {
  const h = heightOfJob(job);
  return (
    <>
      <path className="ik-face" d={tornTop(h, P_PAPER.w)} />
      <g clipPath={`url(#${clip})`}>
        <text
          className="ik-screen-text ik-dim"
          x={P_PAPER.w / 2}
          y={-h + 8}
          fontSize={4.2}
          textAnchor="middle"
        >
          JOB #{job.id}
        </text>
        {Array.from({ length: job.items }, (_, k) => (
          <path
            key={k}
            className="ik-detail"
            d={`M3 ${-h + 13 + k * 5}h${9 + ((k * 5) % 7)}M${P_PAPER.w - 9} ${-h + 13 + k * 5}h6`}
          />
        ))}
        <path
          className="ik-detail"
          d={`M3 -13h${P_PAPER.w - 6}`}
          strokeDasharray="1 2"
        />
        <text
          className="ik-screen-text"
          x={2.5}
          y={-4.6}
          fontSize={5.2}
          fontWeight={700}
        >
          {job.total}
        </text>
      </g>
    </>
  );
}

function PaperRoll({
  jobStep,
  feeding,
}: {
  jobStep: number;
  feeding: boolean;
}) {
  return (
    <>
      <circle
        className="ik-well"
        cx={ROLL_WINDOW.x}
        cy={ROLL_WINDOW.y}
        r={ROLL_WINDOW.r}
      />
      <g transform={`translate(${ROLL_WINDOW.x} ${ROLL_WINDOW.y})`}>
        <circle className="ik-detail" r={ROLL.paper} />
        <g key={jobStep} className={feeding ? "ct-roll" : undefined}>
          <path className="ik-detail" d={SPOKES} />
          <path className="ik-line" d={`M${ROLL.core} 0H${ROLL.paper}`} />
        </g>
        <circle className="ik-fill" r={ROLL.core - 0.6} />
      </g>
    </>
  );
}

/* ============================================================================
   4. HOST - 3 DESKTOP PC (Exact Chapter 1 DNS Server Rack geometry, renamed as PC!)
      Placed on the OTHER (Left) side of the Router: (PCX = -245, PCY = 235)
      Base depth extended to d = 148 so "Host - 3 · IP = 192.168.142.4"
      sits cleanly engraved on the front free space of the PC Base!
   ============================================================================ */
const PCX = -245;
const PCY = 235;

const PC_BASE = { x: PCX, y: PCY, z: 0, w: 176, d: 148, h: 8 };
const PC_RACK = { x: PCX + 12, y: PCY + 12, w: 132, d: 44 };
const POST = 7;
const PC_PLINTH = {
  x: PC_RACK.x,
  y: PC_RACK.y,
  z: PC_BASE.h,
  w: PC_RACK.w,
  d: PC_RACK.d,
  h: 6,
};
const PC_Z0 = PC_PLINTH.z + PC_PLINTH.h;
const PC_UNIT = {
  x: PC_RACK.x + POST,
  y: PC_RACK.y + 1,
  w: PC_RACK.w - 2 * POST,
  d: PC_RACK.d - 2,
};
const PC_LOWER = { ...PC_UNIT, z: PC_Z0, h: 14 };
const PC_CORE = { ...PC_UNIT, z: PC_LOWER.z + PC_LOWER.h + 1.5, h: 50 };
const PC_CAP = {
  x: PC_RACK.x,
  y: PC_RACK.y,
  z: PC_CORE.z + PC_CORE.h + 1.5,
  w: PC_RACK.w,
  d: PC_RACK.d,
  h: 6,
};
const PC_LEFT = {
  x: PC_RACK.x,
  y: PC_RACK.y,
  z: PC_Z0,
  w: POST,
  d: PC_RACK.d,
  h: PC_CAP.z - PC_Z0,
};
const PC_RIGHT = { ...PC_LEFT, x: PC_RACK.x + PC_RACK.w - POST };
const PC_KEY = { x: PCX + 114, y: PCY + 104, z: PC_BASE.h, w: 48, d: 24, h: 6 };
const PC_LCD = { x: 7, y: 5, w: 60, h: 18 };
const PC_SOCKET = { w: 9.2, h: 8.2, y: 33 };

const PC_ACTIVE_PORTS = [0, 2, 4, 6] as const;
const PC_ACTIVE_SET: ReadonlySet<number> = new Set(PC_ACTIVE_PORTS);
const PC_PORTS = Array.from({ length: 8 }, (_, k) => ({
  k,
  x: 7 + k * 13,
  activePort: PC_ACTIVE_SET.has(k),
}));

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

/* ============================================================================
   5. HOST - 4 SECOND LAPTOP (Exact Chapter 1 Laptop from security-key.tsx!)
      Placed on the Left Side of the Router (L2X = -15, L2Y = 465), directly
      below Host-3 Desktop PC and to the left of Host-2 Printer!
      Base depth extended to d = 142 so "Host - 4 · IP = 192.168.142.5"
      sits cleanly engraved on the front free space of the Laptop base!
   ============================================================================ */
const L2X = -15;
const L2Y = 465;

const L2_BASE = { x: L2X, y: L2Y, z: 0, w: 184, d: 142, h: 8 };
const L2_DECK = { x: L2X + 14, y: L2Y + 16, z: L2_BASE.h, w: 104, d: 70, h: 7 };
const L2_LID = {
  x: L2_DECK.x,
  y: L2_DECK.y,
  z: L2_DECK.z + L2_DECK.h,
  w: L2_DECK.w,
  d: 4,
  h: 64,
};
const L2_PORT_Z = L2_DECK.z + L2_DECK.h / 2;
const L2_KEY = {
  x: L2_DECK.x + L2_DECK.w + 4,
  y: L2Y + 50,
  z: L2_PORT_Z - 2.8,
  w: 50,
  d: 24,
  h: 5.6,
};
const L2_PLUG = {
  x: L2_DECK.x + L2_DECK.w,
  y: L2_KEY.y + 9,
  z: L2_PORT_Z - 1.5,
  w: 4,
  d: 6,
  h: 3,
};
const L2_DISC = {
  x: L2_KEY.x + 17,
  y: L2_KEY.y + 4.5,
  z: L2_KEY.z + L2_KEY.h,
  w: 15,
  d: 15,
  h: 1.6,
};
const L2_DISC_TOP: Vec3 = [
  L2_DISC.x + L2_DISC.w / 2,
  L2_DISC.y + L2_DISC.d / 2,
  L2_DISC.z + L2_DISC.h,
];

/* ============================================================================
   6. HOST - 5 MOBILE PHONE (Pure react-isokit 3D Smartphone on Docking Base!)
      Placed at Lower-Right of the Router (PHX = 480, PHY = -10), completing
      the symmetrical 5-Host Star LAN Topology!
      Base depth d = 142 so "Host - 5 · IP = 192.168.142.6" sits cleanly
      engraved on the front free space of the Smartphone Base!
   ============================================================================ */
const PHX = 480;
const PHY = -10;

const PH_BASE = { x: PHX, y: PHY, z: 0, w: 176, d: 142, h: 8 };
// Smartphone Wireless Charging / Dock Cradle
const PH_DOCK = { x: PHX + 26, y: PHY + 16, z: PH_BASE.h, w: 118, d: 70, h: 4 };
// Sleek 3D Isometric Smartphone Body (matching the angled smartphone in your reference image!)
const PH_BODY = {
  x: PHX + 34,
  y: PHY + 20,
  z: PH_DOCK.z + PH_DOCK.h,
  w: 102,
  d: 60,
  h: 7.5,
};
// Interactive Smartphone Home / Ping Switch Key on the Right Side of the Phone Base
const PH_KEY = {
  x: PHX + 116,
  y: PHY + 98,
  z: PH_BASE.h,
  w: 46,
  d: 24,
  h: 5.5,
};
const PH_KEY_TOP: Vec3 = [
  PH_KEY.x + PH_KEY.w / 2,
  PH_KEY.y + PH_KEY.d / 2,
  PH_KEY.z + PH_KEY.h,
];

/* ============================================================================
   6B. CENTRAL NETWORK SWITCH (Pure react-isokit 3D 8-Port Gigabit Switch!)
       Descends from above into the newly opened center gap in Stage 6!
       Matches the dark charcoal 8-port Switch with 6-way arrows & "Switch"
       badge from your reference image!
   ============================================================================ */
const SWX = 95;
const SWY = 95;

const SW_BASE = { x: SWX, y: SWY, z: 0, w: 164, d: 124, h: 7 };
const SW_BODY = {
  x: SWX + 14,
  y: SWY + 14,
  z: SW_BASE.h,
  w: 136,
  d: 88,
  h: 24,
};
const SW_TOP_CAP = {
  x: SWX + 16,
  y: SWY + 16,
  z: SW_BODY.z + SW_BODY.h,
  w: 132,
  d: 84,
  h: 4,
};
const SW_PORTS = Array.from({ length: 8 }, (_, k) => ({
  k,
  x: 16 + k * 13.5,
  y: 9,
  w: 10.5,
  h: 9,
}));

// Separation 2D Screen Offsets when Stage 6 separates all 6 devices to open the center gap!
const SEP_ROUTER: [number, number] = [0, -210];
const SEP_LAPTOP1: [number, number] = [105, -65];
const SEP_PHONE: [number, number] = [105, 85];
const SEP_PRINTER: [number, number] = [0, 155];
const SEP_LAPTOP2: [number, number] = [-105, 85];
const SEP_PC: [number, number] = [-105, -65];

// Helper to build a direct 2D radial line between the Central Switch and a separated outer device
function buildRadialLink2D(x0: number, y0: number, x1: number, y1: number) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const endX = x1 - ux * 8;
  const endY = y1 - uy * 8;
  const drawLen = Math.hypot(endX - x0, endY - y0) || 1;
  const pointAt = (t: number): [number, number] => {
    const p = Math.max(0, Math.min(1, t));
    return [x0 + (endX - x0) * p, y0 + (endY - y0) * p];
  };
  return {
    x0,
    y0,
    x1,
    y1,
    endX,
    endY,
    ux,
    uy,
    drawLen,
    pointAt,
    startPort: [x0 + ux * 10, y0 + uy * 10] as [number, number],
    endPort: [x1 - ux * 14, y1 - uy * 14] as [number, number],
  };
}

/* ============================================================================
   7. ISOMETRIC BLACK L-ELBOW CONNECTIONS (Router -> All 5 LAN Hosts)
   ============================================================================ */
// Path 1: Router -> Host-1 Laptop (Top-Right)
const ELBOW1_X = LX + 56;
const ELBOW1_Y = 108;
const PATH1_START_3D: Vec3 = [R_BASE.x + R_BASE.w, ELBOW1_Y, 4.5];
const PATH1_ELBOW_3D: Vec3 = [ELBOW1_X, ELBOW1_Y, 4.5];
const PATH1_END_3D: Vec3 = [ELBOW1_X, LY + L_BASE.d, 4.5];

const SIGNAL_TO_LAPTOP: readonly Vec3[] = [
  PATH1_START_3D,
  PATH1_ELBOW_3D,
  PATH1_END_3D,
  [L_LID.x + L_LID.w / 2, L_LID.y + L_LID.d, L_LID.z + L_LID.h / 2],
];

// Path 2: Router -> Host-2 Network Printer (Bottom-Center)
const ELBOW2_X = 115;
const ELBOW2_Y = PY + 65;
const PATH2_START_3D: Vec3 = [ELBOW2_X, R_BASE.y + R_BASE.d, 4.5];
const PATH2_ELBOW_3D: Vec3 = [ELBOW2_X, ELBOW2_Y, 4.5];
const PATH2_END_3D: Vec3 = [PX, ELBOW2_Y, 4.5];

const SIGNAL_TO_PRINTER: readonly Vec3[] = [
  PATH2_START_3D,
  PATH2_ELBOW_3D,
  PATH2_END_3D,
  ...P_CABLE,
];

// Path 3: Router -> Host-3 Desktop PC (Left Side of Router)
// Exits Router's front-left edge at (x = 42, y = 148), goes down-left along +Y to (x = 42, y = PCY + 80),
// then turns 90° in isometric grid space and goes up-left along -X into the PC Base's front-right edge (x = PCX + PC_BASE.w, y = PCY + 80)!
const ELBOW3_X = 42;
const ELBOW3_Y = PCY + 80;
const PATH3_START_3D: Vec3 = [ELBOW3_X, R_BASE.y + R_BASE.d, 4.5];
const PATH3_ELBOW_3D: Vec3 = [ELBOW3_X, ELBOW3_Y, 4.5];
const PATH3_END_3D: Vec3 = [PCX + PC_BASE.w, ELBOW3_Y, 4.5];

const SIGNAL_TO_PC: readonly Vec3[] = [
  PATH3_START_3D,
  PATH3_ELBOW_3D,
  PATH3_END_3D,
  [PC_CORE.x + PC_CORE.w / 2, PC_CORE.y + PC_CORE.d, PC_CORE.z + 20],
];

// Path 4: Router -> Host-4 Second Laptop (Lower-Left Side of Router)
// Exits Router's front-left edge at (x = 78, y = 148), goes down-left along +Y to (x = 78, y = L2Y - 52),
// then turns 90° in isometric grid space and goes down-right/into Laptop 2's back-right edge (x = L2X + 125, y = L2Y)!
const ELBOW4_X = 78;
const ELBOW4_Y = L2Y;
const PATH4_START_3D: Vec3 = [ELBOW4_X, R_BASE.y + R_BASE.d, 4.5];
const PATH4_ELBOW_3D: Vec3 = [ELBOW4_X, ELBOW4_Y + 55, 4.5];
const PATH4_END_3D: Vec3 = [L2X + L2_BASE.w, ELBOW4_Y + 55, 4.5];

const SIGNAL_TO_LAPTOP2: readonly Vec3[] = [
  PATH4_START_3D,
  PATH4_ELBOW_3D,
  PATH4_END_3D,
  L2_DISC_TOP,
];

// Path 5: Router -> Host-5 Mobile Phone (Lower-Right Side of Router)
// Exits Router's front-right edge at (x = 176, y = 136), goes down-right along +X to (x = 420, y = 136),
// then turns 90° in isometric grid space and goes up-right along -Y into the Phone Base's left edge (x = PHX, y = 76)!
const PATH5_START_3D: Vec3 = [R_BASE.x + R_BASE.w, 136, 4.5];
const PATH5_ELBOW_3D: Vec3 = [420, 136, 4.5];
const PATH5_END_3D: Vec3 = [PHX, 76, 4.5];

const SIGNAL_TO_PHONE: readonly Vec3[] = [
  PATH5_START_3D,
  PATH5_ELBOW_3D,
  PATH5_END_3D,
  PH_KEY_TOP,
];

function makeScreenViewBox(
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  aspect = 2.05,
  pad = 44,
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

function buildLPath2D(a3d: Vec3, b3d: Vec3, c3d: Vec3) {
  const [p0x, p0y] = project(...a3d);
  const [p1x, p1y] = project(...b3d);
  const [p2x, p2y] = project(...c3d);

  const s2dx = p2x - p1x;
  const s2dy = p2y - p1y;
  const s2len = Math.hypot(s2dx, s2dy) || 1;
  const s2ux = s2dx / s2len;
  const s2uy = s2dy / s2len;

  const endX = p2x - s2ux * 7;
  const endY = p2y - s2uy * 7;

  const s1len = Math.hypot(p1x - p0x, p1y - p0y) || 1;
  const s2drawLen = Math.hypot(endX - p1x, endY - p1y) || 1;
  const totalLen = s1len + s2drawLen;

  const pointAt = (t: number): [number, number] => {
    const dist = Math.max(0, Math.min(1, t)) * totalLen;
    if (dist <= s1len) {
      const p = dist / s1len;
      return [p0x + (p1x - p0x) * p, p0y + (p1y - p0y) * p];
    } else {
      const p = (dist - s1len) / s2drawLen;
      return [p1x + (endX - p1x) * p, p1y + (endY - p1y) * p];
    }
  };

  return {
    p0x,
    p0y,
    p1x,
    p1y,
    p2x,
    p2y,
    endX,
    endY,
    s2ux,
    s2uy,
    pointAt,
    waypoints: [
      pointAt(0.18),
      [p1x, p1y] as [number, number],
      pointAt(0.64),
      pointAt(0.85),
    ],
  };
}

const LPATH_LAPTOP = buildLPath2D(
  PATH1_START_3D,
  PATH1_ELBOW_3D,
  PATH1_END_3D,
);
const LPATH_PRINTER = buildLPath2D(
  PATH2_START_3D,
  PATH2_ELBOW_3D,
  PATH2_END_3D,
);
const LPATH_PC = buildLPath2D(PATH3_START_3D, PATH3_ELBOW_3D, PATH3_END_3D);
const LPATH_LAPTOP2 = buildLPath2D(
  PATH4_START_3D,
  PATH4_ELBOW_3D,
  PATH4_END_3D,
);
const LPATH_PHONE = buildLPath2D(
  PATH5_START_3D,
  PATH5_ELBOW_3D,
  PATH5_END_3D,
);

// Compute exact 2D screen coordinates for shadows & Wi-Fi waves
const [ROUTER_SHADOW_X, ROUTER_SHADOW_Y] = project(
  R_BASE.x + R_BASE.w / 2,
  R_BASE.y + R_BASE.d / 2,
  0,
);
const [LAPTOP_SHADOW_X, LAPTOP_SHADOW_Y] = project(
  L_BASE.x + L_BASE.w / 2,
  L_BASE.y + L_BASE.d / 2,
  0,
);
const [PRINTER_SHADOW_X, PRINTER_SHADOW_Y] = project(
  P_BASE.x + P_BASE.w / 2,
  P_BASE.y + P_BASE.d / 2,
  0,
);
const [PC_SHADOW_X, PC_SHADOW_Y] = project(
  PC_BASE.x + PC_BASE.w / 2,
  PC_BASE.y + PC_BASE.d / 2,
  0,
);
const [LAPTOP2_SHADOW_X, LAPTOP2_SHADOW_Y] = project(
  L2_BASE.x + L2_BASE.w / 2,
  L2_BASE.y + L2_BASE.d / 2,
  0,
);
const [PHONE_SHADOW_X, PHONE_SHADOW_Y] = project(
  PH_BASE.x + PH_BASE.w / 2,
  PH_BASE.y + PH_BASE.d / 2,
  0,
);
const [SWITCH_SHADOW_X, SWITCH_SHADOW_Y] = project(
  SW_BASE.x + SW_BASE.w / 2,
  SW_BASE.y + SW_BASE.d / 2,
  0,
);
const [WIFI_ORIGIN_X, WIFI_ORIGIN_Y] = project(
  R_TOP_DECK.x + R_TOP_DECK.w / 2,
  R_TOP_DECK.y + R_TOP_DECK.d / 2,
  R_TOP_DECK.z + R_TOP_DECK.h + 22,
);

// 6 Radial Links from the Central Switch (SWITCH_SHADOW_X, SWITCH_SHADOW_Y) to each separated device in Stage 6!
// 1) Switch -> Top Router (Default Gateway .1)
const SW_LINK_ROUTER = buildRadialLink2D(
  SWITCH_SHADOW_X - 2,
  SWITCH_SHADOW_Y - 72,
  ROUTER_SHADOW_X + SEP_ROUTER[0] + 6,
  ROUTER_SHADOW_Y + SEP_ROUTER[1] + 72,
);
// 2) Switch -> Top-Right Host-1 Laptop (.2)
const SW_LINK_LAPTOP1 = buildRadialLink2D(
  SWITCH_SHADOW_X + 78,
  SWITCH_SHADOW_Y - 22,
  LAPTOP_SHADOW_X + SEP_LAPTOP1[0] - 96,
  LAPTOP_SHADOW_Y + SEP_LAPTOP1[1] + 32,
);
// 3) Switch -> Bottom-Right Host-5 Mobile Phone (.6)
const SW_LINK_PHONE = buildRadialLink2D(
  SWITCH_SHADOW_X + 78,
  SWITCH_SHADOW_Y + 26,
  PHONE_SHADOW_X + SEP_PHONE[0] - 92,
  PHONE_SHADOW_Y + SEP_PHONE[1] - 22,
);
// 4) Switch -> Bottom-Center Host-2 Network Printer (.3)
const SW_LINK_PRINTER = buildRadialLink2D(
  SWITCH_SHADOW_X + 4,
  SWITCH_SHADOW_Y + 64,
  PRINTER_SHADOW_X + SEP_PRINTER[0] + 4,
  PRINTER_SHADOW_Y + SEP_PRINTER[1] - 74,
);
// 5) Switch -> Bottom-Left Host-4 Second Laptop (.5)
const SW_LINK_LAPTOP2 = buildRadialLink2D(
  SWITCH_SHADOW_X - 78,
  SWITCH_SHADOW_Y + 24,
  LAPTOP2_SHADOW_X + SEP_LAPTOP2[0] + 96,
  LAPTOP2_SHADOW_Y + SEP_LAPTOP2[1] - 22,
);
// 6) Switch -> Top-Left Host-3 Desktop PC (.4)
const SW_LINK_PC = buildRadialLink2D(
  SWITCH_SHADOW_X - 78,
  SWITCH_SHADOW_Y - 22,
  PC_SHADOW_X + SEP_PC[0] + 92,
  PC_SHADOW_Y + SEP_PC[1] + 32,
);

const ALL_SWITCH_LINKS = [
  SW_LINK_ROUTER,
  SW_LINK_LAPTOP1,
  SW_LINK_PRINTER,
  SW_LINK_PC,
  SW_LINK_LAPTOP2,
  SW_LINK_PHONE,
] as const;

// ViewBoxes for Stage 0 (Router) through Stage 8 (WAN Cloud Connecting Two Complete LANs!)
const STAGE_VIEWBOXES: Record<LanStage, string> = {
  0: makeScreenViewBox(-205, 225, -105, 205, 2.05, 42),
  1: makeScreenViewBox(-210, 620, -135, 225, 2.05, 48),
  2: makeScreenViewBox(-215, 620, -135, 425, 2.05, 48),
  3: makeScreenViewBox(-565, 620, -135, 425, 2.05, 48),
  4: makeScreenViewBox(-565, 620, -135, 435, 2.05, 48),
  5: makeScreenViewBox(-565, 645, -135, 440, 2.05, 48),
  6: makeScreenViewBox(-685, 755, -315, 585, 2.05, 48),
  7: makeScreenViewBox(-765, 995, -350, 675, 2.05, 42),
  8: makeScreenViewBox(-755, 2765, -365, 815, 2.05, 52),
  9: makeScreenViewBox(-755, 3480, -420, 860, 2.05, 48),
  10: makeScreenViewBox(4910, 6260, 34, 392, 2.25, 18),
};

const LAN_ELLIPSE_CX = SWITCH_SHADOW_X;
const LAN_ELLIPSE_CY = 162;
const LAN_ELLIPSE_RX = 745;
const LAN_ELLIPSE_RY = 432;
const LAN_ELLIPSE_PATH = `M ${LAN_ELLIPSE_CX} ${LAN_ELLIPSE_CY - LAN_ELLIPSE_RY} A ${LAN_ELLIPSE_RX} ${LAN_ELLIPSE_RY} 0 1 1 ${LAN_ELLIPSE_CX} ${LAN_ELLIPSE_CY + LAN_ELLIPSE_RY} A ${LAN_ELLIPSE_RX} ${LAN_ELLIPSE_RY} 0 1 1 ${LAN_ELLIPSE_CX} ${LAN_ELLIPSE_CY - LAN_ELLIPSE_RY}`;

// Stage 8 & 9 (Steps 9 & 10): Second LAN Offset & Central WAN Cloud Coordinates
const RIGHT_LAN_DX = 1980;
const RIGHT_LAN_DY = 24;
const WAN_CLOUD_CX = 1007;
const WAN_CLOUD_CY = 648;
const WAN_LEFT_LINK_PATH = `M ${SWITCH_SHADOW_X + 94} ${SWITCH_SHADOW_Y + 6} L ${WAN_CLOUD_CX - 126} ${SWITCH_SHADOW_Y + 6} Q ${WAN_CLOUD_CX - 74} ${SWITCH_SHADOW_Y + 6} ${WAN_CLOUD_CX - 74} ${SWITCH_SHADOW_Y + 58} L ${WAN_CLOUD_CX - 74} ${WAN_CLOUD_CY - 82}`;
const WAN_RIGHT_LINK_PATH = `M ${WAN_CLOUD_CX + 74} ${WAN_CLOUD_CY - 82} L ${WAN_CLOUD_CX + 74} ${SWITCH_SHADOW_Y + RIGHT_LAN_DY + 58} Q ${WAN_CLOUD_CX + 74} ${SWITCH_SHADOW_Y + RIGHT_LAN_DY + 6} ${WAN_CLOUD_CX + 126} ${SWITCH_SHADOW_Y + RIGHT_LAN_DY + 6} L ${SWITCH_SHADOW_X + RIGHT_LAN_DX - 102} ${SWITCH_SHADOW_Y + RIGHT_LAN_DY + 6}`;
const WAN_FULL_PACKET_OUT_PATH = `${WAN_LEFT_LINK_PATH} L ${WAN_CLOUD_CX + 74} ${WAN_CLOUD_CY - 82} L ${WAN_CLOUD_CX + 74} ${SWITCH_SHADOW_Y + RIGHT_LAN_DY + 58} Q ${WAN_CLOUD_CX + 74} ${SWITCH_SHADOW_Y + RIGHT_LAN_DY + 6} ${WAN_CLOUD_CX + 126} ${SWITCH_SHADOW_Y + RIGHT_LAN_DY + 6} L ${SWITCH_SHADOW_X + RIGHT_LAN_DX - 102} ${SWITCH_SHADOW_Y + RIGHT_LAN_DY + 6}`;
const WAN_FULL_PACKET_BACK_PATH = `M ${SWITCH_SHADOW_X + RIGHT_LAN_DX - 102} ${SWITCH_SHADOW_Y + RIGHT_LAN_DY + 6} L ${WAN_CLOUD_CX + 126} ${SWITCH_SHADOW_Y + RIGHT_LAN_DY + 6} Q ${WAN_CLOUD_CX + 74} ${SWITCH_SHADOW_Y + RIGHT_LAN_DY + 6} ${WAN_CLOUD_CX + 74} ${SWITCH_SHADOW_Y + RIGHT_LAN_DY + 58} L ${WAN_CLOUD_CX + 74} ${WAN_CLOUD_CY - 82} L ${WAN_CLOUD_CX - 74} ${WAN_CLOUD_CY - 82} L ${WAN_CLOUD_CX - 74} ${SWITCH_SHADOW_Y + 58} Q ${WAN_CLOUD_CX - 74} ${SWITCH_SHADOW_Y + 6} ${WAN_CLOUD_CX - 126} ${SWITCH_SHADOW_Y + 6} L ${SWITCH_SHADOW_X + 94} ${SWITCH_SHADOW_Y + 6}`;

// Stage 9 (Step 10): Local Switch Traffic Path (Host-1 Laptop .2 -> Switch -> Host-2 Printer .3) & WAN Cut Point
const LOCAL_PRINT_PATH = `M ${SW_LINK_LAPTOP1.x1} ${SW_LINK_LAPTOP1.y1} L ${SW_LINK_LAPTOP1.x0} ${SW_LINK_LAPTOP1.y0} L ${SWITCH_SHADOW_X} ${SWITCH_SHADOW_Y} L ${SW_LINK_PRINTER.x0} ${SW_LINK_PRINTER.y0} L ${SW_LINK_PRINTER.x1} ${SW_LINK_PRINTER.y1}`;
const WAN_CUT_X = WAN_CLOUD_CX - 74;
const WAN_CUT_Y = (SWITCH_SHADOW_Y + 58 + (WAN_CLOUD_CY - 82)) / 2;
const WAN_LEFT_TO_CUT_PATH = `M ${SWITCH_SHADOW_X + 94} ${SWITCH_SHADOW_Y + 6} L ${WAN_CLOUD_CX - 126} ${SWITCH_SHADOW_Y + 6} Q ${WAN_CLOUD_CX - 74} ${SWITCH_SHADOW_Y + 6} ${WAN_CLOUD_CX - 74} ${SWITCH_SHADOW_Y + 58} L ${WAN_CUT_X} ${WAN_CUT_Y}`;

// Stage 10 (Step 11): Cloud VPC Subnetting (10.0.0.0/16 -> 3 × /24 Tiers)
const VPC_COS_30 = Math.cos(Math.PI / 6);

function isoFromScreen(sx: number, sy: number): [number, number] {
  const diff = sx / VPC_COS_30;
  const sum = sy * 2;
  return [(diff + sum) / 2, (sum - diff) / 2];
}

interface VpcTierDef {
  id: 0 | 1 | 2;
  short: string;
  title: string;
  cidr: string;
  role: string;
  range: string;
  access: string;
  sampleIp: string;
  badge: string;
  accent: string;
  tint: string;
  cx: number;
  cy: number;
}

const VPC_TIERS: readonly VpcTierDef[] = [
  {
    id: 0,
    short: "Public .1",
    title: "Public Subnet",
    cidr: "10.0.1.0/24",
    role: "Edge LB / NAT",
    range: "10.0.1.1 – .254",
    access: "Internet ↔ LB",
    sampleIp: "10.0.1.5",
    badge: "LB",
    accent: "#2563eb",
    tint: "#dbeafe",
    cx: 5155,
    cy: 238,
  },
  {
    id: 1,
    short: "App .2",
    title: "App Subnet",
    cidr: "10.0.2.0/24",
    role: "Private APIs",
    range: "10.0.2.1 – .254",
    access: "LB → App only",
    sampleIp: "10.0.2.10",
    badge: "APP",
    accent: "#059669",
    tint: "#d1fae5",
    cx: 5455,
    cy: 238,
  },
  {
    id: 2,
    short: "DB .3",
    title: "DB Subnet",
    cidr: "10.0.3.0/24",
    role: "Isolated DB",
    range: "10.0.3.1 – .254",
    access: "App → DB only",
    sampleIp: "10.0.3.20",
    badge: "DB",
    accent: "#d97706",
    tint: "#fef3c7",
    cx: 5755,
    cy: 238,
  },
];

const VPC_BOX_W = 58;
const VPC_BOX_D = 58;

const VPC_BOX_LAYOUT = VPC_TIERS.map((tier) => {
  const [isoCx, isoCy] = isoFromScreen(tier.cx, tier.cy - 6);
  return {
    ...tier,
    boxX: isoCx - VPC_BOX_W / 2,
    boxY: isoCy - VPC_BOX_D / 2,
  };
});

const VPC_FLOW_OUT_PATH = "M 4956 238 L 5155 238 L 5455 238 L 5755 238";
const VPC_FLOW_BACK_PATH = "M 5755 238 L 5455 238 L 5155 238 L 4956 238";
const VPC_BLOCK_ATTACK_PATH = "M 4956 238 Q 5325 352 5650 282";

function parseViewBox(vb: string): [number, number, number, number] {
  const nums = vb.split(/\s+/).map(Number);
  return [nums[0] || 0, nums[1] || 0, nums[2] || 800, nums[3] || 400];
}

interface LanGatewayDiagramProps {
  stage?: LanStage;
}

export default function LanGatewayDiagram({
  stage = 0,
}: LanGatewayDiagramProps) {
  // Interactive SVG camera: smooth stage transitions + mouse/touch drag-to-pan + wheel/button zoom
  const camera = useInteractiveSvgCamera(STAGE_VIEWBOXES[stage], {
    transitionDurationMs: stage === 6 ? 1220 : stage === 8 ? 1120 : stage === 9 ? 980 : 920,
    transitionDelayMs: stage === 6 ? 220 : 0,
  });

  const [pulseCount, setPulseCount] = useState(1);
  const [wifiLit, setWifiLit] = useState(true);

  const [laptopConnActive, setLaptopConnActive] = useState(stage >= 1 && stage < 6);
  const [printerConnActive, setPrinterConnActive] = useState(stage >= 2 && stage < 6);
  const [pcConnActive, setPcConnActive] = useState(stage >= 3 && stage < 6);
  const [laptop2ConnActive, setLaptop2ConnActive] = useState(stage >= 4 && stage < 6);
  const [phoneConnActive, setPhoneConnActive] = useState(stage >= 5 && stage < 6);

  // Stage 6 Choreography States:
  // 1) cablesBreaking -> old L-elbow cables flash & smoothly retract/dissolve
  // 2) devicesSeparated + sepProgress (0..1) -> all 6 devices smoothly glide outward in rAF sync
  // 3) switchShadowVisible + switchDropped -> pre-landing floor shadow + 8-Port Switch descends from sky
  // 4) switchLinksActive + switchCableGrowT (0..1) -> 6 radial black cables smoothly draw outward from Switch to all 6 devices
  // 5) switchPacketsActive -> one-way blue packet dots travel smoothly from Switch to all 6 devices!
  const [cablesBreaking, setCablesBreaking] = useState(false);
  const [devicesSeparated, setDevicesSeparated] = useState(stage >= 6);
  const [sepProgress, setSepProgress] = useState(stage >= 6 ? 1 : 0);
  const sepProgressRef = useRef(stage >= 6 ? 1 : 0);
  const [switchShadowVisible, setSwitchShadowVisible] = useState(stage >= 6);
  const [switchDropped, setSwitchDropped] = useState(stage >= 6);
  const [switchLinksActive, setSwitchLinksActive] = useState(stage >= 6);
  const [switchCableGrowT, setSwitchCableGrowT] = useState(stage >= 6 ? 1 : 0);
  const [switchPacketsActive, setSwitchPacketsActive] = useState(stage >= 6);
  const [switchDotT, setSwitchDotT] = useState(0);
  const [switchArrived, setSwitchArrived] = useState(false);
  const [switchBurstKey, setSwitchBurstKey] = useState(0);
  const switchArrivedRef = useRef(false);
  const prevStageRef = useRef<LanStage>(stage);

  // Stage 8 (WAN) One-Shot Incoming Choreography States for Second LAN + WAN Bridge
  const [lan2CableGrowT, setLan2CableGrowT] = useState(stage >= 9 ? 1 : 0);
  const [lan2PacketsActive, setLan2PacketsActive] = useState(stage >= 9);
  const [wanBridgeGrowT, setWanBridgeGrowT] = useState(stage >= 9 ? 1 : 0);
  const [wanPacketsActive, setWanPacketsActive] = useState(stage >= 9);

  // Stage 9 (Step 10) Interactive LAN vs WAN Offline Lab States
  const [wanOnline, setWanOnline] = useState(true);
  const [localProbe, setLocalProbe] = useState<{ seq: number; active: boolean }>({
    seq: 0,
    active: false,
  });
  const [wanProbe, setWanProbe] = useState<{
    seq: number;
    active: boolean;
    blocked: boolean;
    droppedAtCut: boolean;
  }>({
    seq: 0,
    active: false,
    blocked: false,
    droppedAtCut: false,
  });
  const [labFeedback, setLabFeedback] = useState<{
    kind: "idle" | "ok" | "fail";
    text: string;
  }>({
    kind: "idle",
    text: "Cut WAN, then test Print vs Ping.",
  });
  const probeTimersRef = useRef<number[]>([]);

  // Stage 10 (Step 11) Interactive Cloud VPC (10.0.0.0/16 -> 3 × /24 Tiers) States
  const [selectedVpcTier, setSelectedVpcTier] = useState<0 | 1 | 2>(0);
  const [vpcFlowMode, setVpcFlowMode] = useState<"normal" | "blocked">("normal");
  const [vpcProbeSeq, setVpcProbeSeq] = useState<number>(0);

  // One-way Blue Dot #1: Router -> Host-1 Laptop
  const [laptopDotT, setLaptopDotT] = useState(0);
  const [arrivedAtLaptop, setArrivedAtLaptop] = useState(false);
  const [laptopBurstKey, setLaptopBurstKey] = useState(0);
  const laptopArrivedRef = useRef(false);

  // One-way Blue Dot #2: Router -> Host-2 Network Printer
  const [printerDotT, setPrinterDotT] = useState(0);
  const [arrivedAtPrinter, setArrivedAtPrinter] = useState(false);
  const [printerBurstKey, setPrinterBurstKey] = useState(0);
  const [printJobStep, setPrintJobStep] = useState(1);
  const printerArrivedRef = useRef(false);

  // One-way Blue Dot #3: Router -> Host-3 Desktop PC
  const [pcDotT, setPcDotT] = useState(0);
  const [arrivedAtPc, setArrivedAtPc] = useState(false);
  const [pcBurstKey, setPcBurstKey] = useState(0);
  const pcArrivedRef = useRef(false);

  // One-way Blue Dot #4: Router -> Host-4 Second Laptop
  const [laptop2DotT, setLaptop2DotT] = useState(0);
  const [arrivedAtLaptop2, setArrivedAtLaptop2] = useState(false);
  const [laptop2BurstKey, setLaptop2BurstKey] = useState(0);
  const laptop2ArrivedRef = useRef(false);

  // One-way Blue Dot #5: Router -> Host-5 Mobile Phone
  const [phoneDotT, setPhoneDotT] = useState(0);
  const [arrivedAtPhone, setArrivedAtPhone] = useState(false);
  const [phoneBurstKey, setPhoneBurstKey] = useState(0);
  const phoneArrivedRef = useRef(false);

  const baseClip = useId().replace(/:/g, "");

  // 1B. Ultra-smooth rAF interpolation for the 6 devices' outward separation (sepProgress 0 <-> 1)
  useEffect(() => {
    if (stage >= 9 && devicesSeparated) {
      sepProgressRef.current = 1;
      setSepProgress(1);
      return;
    }

    const from = sepProgressRef.current;
    const to = devicesSeparated ? 1 : 0;
    if (Math.abs(to - from) < 0.001) {
      sepProgressRef.current = to;
      setSepProgress(to);
      return;
    }

    const duration = devicesSeparated ? 1160 : 720;
    const t0 = performance.now();
    let raf = 0;

    // Silky quintic ease-in-out so separation starts gently, glides smoothly, and cushions to a stop
    const easeInOutQuint = (x: number) =>
      x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const e = easeInOutQuint(p);
      const val = from + (to - from) * e;
      sepProgressRef.current = val;
      setSepProgress(val);
      if (p < 1) {
        raf = window.requestAnimationFrame(step);
      }
    };

    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [devicesSeparated, stage]);

  // 1C. Smooth Radial Cable Growth from Central Switch outward to all 6 Devices (switchCableGrowT 0 -> 1)
  useEffect(() => {
    if (!switchLinksActive) {
      setSwitchCableGrowT(0);
      setSwitchPacketsActive(false);
      return;
    }

    if (stage >= 9) {
      setSwitchCableGrowT(1);
      setSwitchPacketsActive(true);
      return;
    }

    const duration = 840;
    const t0 = performance.now();
    let raf = 0;

    const easeInOutCubic = (x: number) =>
      x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      setSwitchCableGrowT(easeInOutCubic(p));
      if (p < 1) {
        raf = window.requestAnimationFrame(step);
      } else {
        setSwitchPacketsActive(true);
      }
    };

    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [switchLinksActive, stage]);

  // 2. Stage Choreography Timers & Sound Effects
  useEffect(() => {
    const timers: number[] = [];
    const rafs: number[] = [];

    if (stage < 8) {
      setLan2CableGrowT(0);
      setLan2PacketsActive(false);
      setWanBridgeGrowT(0);
      setWanPacketsActive(false);
    }

    if (stage !== 9) {
      probeTimersRef.current.forEach((id) => window.clearTimeout(id));
      probeTimersRef.current = [];
      setLocalProbe((p) => ({ ...p, active: false }));
      setWanProbe((p) => ({ ...p, active: false, droppedAtCut: false }));
    }

    if (stage < 6) {
      setCablesBreaking(false);
      setDevicesSeparated(false);
      setSwitchShadowVisible(false);
      setSwitchDropped(false);
      setSwitchLinksActive(false);
      setSwitchPacketsActive(false);
      setSwitchArrived(false);
    }

    if (stage === 0) {
      setLaptopConnActive(false);
      setPrinterConnActive(false);
      setPcConnActive(false);
      setLaptop2ConnActive(false);
      setPhoneConnActive(false);
      setArrivedAtLaptop(false);
      setArrivedAtPrinter(false);
      setArrivedAtPc(false);
      setArrivedAtLaptop2(false);
      setArrivedAtPhone(false);
      playSound("boot");
    } else if (stage === 1) {
      setLaptopConnActive(false);
      setPrinterConnActive(false);
      setPcConnActive(false);
      setLaptop2ConnActive(false);
      setPhoneConnActive(false);
      setArrivedAtLaptop(false);
      setArrivedAtPrinter(false);
      setArrivedAtPc(false);
      setArrivedAtLaptop2(false);
      setArrivedAtPhone(false);
      playSound("whoosh");

      const tLand = window.setTimeout(() => {
        playSound("boot");
      }, 640);

      const tConn = window.setTimeout(() => {
        setLaptopConnActive(true);
        playSound("process");
      }, 900);

      timers.push(tLand, tConn);
    } else if (stage === 2) {
      setLaptopConnActive(true);
      setPrinterConnActive(false);
      setPcConnActive(false);
      setLaptop2ConnActive(false);
      setPhoneConnActive(false);
      setArrivedAtPrinter(false);
      setArrivedAtPc(false);
      setArrivedAtLaptop2(false);
      setArrivedAtPhone(false);
      playSound("whoosh");

      const tLand = window.setTimeout(() => {
        playSound("boot");
      }, 640);

      const tConn = window.setTimeout(() => {
        setPrinterConnActive(true);
        playSound("process");
      }, 900);

      timers.push(tLand, tConn);
    } else if (stage === 3) {
      setLaptopConnActive(true);
      setPrinterConnActive(true);
      setPcConnActive(false);
      setLaptop2ConnActive(false);
      setPhoneConnActive(false);
      setArrivedAtPc(false);
      setArrivedAtLaptop2(false);
      setArrivedAtPhone(false);
      playSound("whoosh");

      const tLand = window.setTimeout(() => {
        playSound("boot");
      }, 640);

      const tConn = window.setTimeout(() => {
        setPcConnActive(true);
        playSound("process");
      }, 900);

      timers.push(tLand, tConn);
    } else if (stage === 4) {
      setLaptopConnActive(true);
      setPrinterConnActive(true);
      setPcConnActive(true);
      setLaptop2ConnActive(false);
      setPhoneConnActive(false);
      setArrivedAtLaptop2(false);
      setArrivedAtPhone(false);
      playSound("whoosh");

      const tLand = window.setTimeout(() => {
        playSound("boot");
      }, 640);

      const tConn = window.setTimeout(() => {
        setLaptop2ConnActive(true);
        playSound("process");
      }, 900);

      timers.push(tLand, tConn);
    } else if (stage === 5) {
      setLaptopConnActive(true);
      setPrinterConnActive(true);
      setPcConnActive(true);
      setLaptop2ConnActive(true);
      setPhoneConnActive(false);
      setArrivedAtPhone(false);
      playSound("whoosh");

      const tLand = window.setTimeout(() => {
        playSound("boot");
      }, 640);

      const tConn = window.setTimeout(() => {
        setPhoneConnActive(true);
        playSound("complete");
      }, 900);

      timers.push(tLand, tConn);
    } else if (stage === 6) {
      if (prevStageRef.current >= 7) {
        // Stepping back from Stage 7/8 -> Stage 6: keep separated Switch star topology intact!
        setCablesBreaking(false);
        setDevicesSeparated(true);
        setSwitchShadowVisible(true);
        setSwitchDropped(true);
        setSwitchLinksActive(true);
        setSwitchPacketsActive(true);
        playSound("toggle");
      } else {
        // STAGE 6 CINEMATIC CHOREOGRAPHY:
        // Phase 1 (0ms – 500ms): All 5 old direct Router connections visibly break & retract!
        setLaptopConnActive(false);
        setPrinterConnActive(false);
        setPcConnActive(false);
        setLaptop2ConnActive(false);
        setPhoneConnActive(false);
        setCablesBreaking(true);
        setDevicesSeparated(false);
        setSwitchShadowVisible(false);
        setSwitchDropped(false);
        setSwitchLinksActive(false);
        setSwitchPacketsActive(false);
        setSwitchArrived(false);
        playSound("toggle");

        // Phase 2 (260ms): All 6 devices (Router + 5 Hosts) smoothly glide outward in rAF sync with camera zoom!
        const tSeparate = window.setTimeout(() => {
          setDevicesSeparated(true);
          playSound("whoosh");
        }, 260);

        // Cleanly unmount broken cables once their 480ms break animation finishes
        const tClearBroken = window.setTimeout(() => {
          setCablesBreaking(false);
        }, 500);

        // Phase 3A (1020ms): Pre-landing target shadow appears on the newly opened center floor
        const tPreShadow = window.setTimeout(() => {
          setSwitchShadowVisible(true);
        }, 1020);

        // Phase 3B (1200ms): The 8-Port Gigabit Network Switch smoothly descends from above!
        const tSwitchDrop = window.setTimeout(() => {
          setSwitchDropped(true);
          playSound("whoosh");
        }, 1200);

        // Sound effect when the Switch touches down on the center floor
        const tSwitchLandSfx = window.setTimeout(() => {
          playSound("boot");
        }, 1820);

        // Phase 4 (2080ms): All 6 radial cables smoothly extend outward from the Central Switch to all 6 devices!
        const tSwitchConnect = window.setTimeout(() => {
          setSwitchLinksActive(true);
          playSound("complete");
        }, 2080);

        timers.push(
          tSeparate,
          tClearBroken,
          tPreShadow,
          tSwitchDrop,
          tSwitchLandSfx,
          tSwitchConnect,
        );
      }
    } else if (stage === 7) {
      // STAGE 7: Keep all 6 separated devices + Central Switch + radial packets active,
      // and sweep the animated 360° LAN Boundary + offline router Q&A card!
      setLaptopConnActive(false);
      setPrinterConnActive(false);
      setPcConnActive(false);
      setLaptop2ConnActive(false);
      setPhoneConnActive(false);
      setCablesBreaking(false);
      setDevicesSeparated(true);
      setSwitchShadowVisible(true);
      setSwitchDropped(true);
      setSwitchLinksActive(true);
      setSwitchPacketsActive(true);
      playSound("whoosh");

      const tRingDone = window.setTimeout(() => {
        playSound("complete");
      }, 720);
      timers.push(tRingDone);
    } else if (stage === 8) {
      // STAGE 8 ONE-SHOT CHOREOGRAPHY:
      // Left LAN stays grounded while Right LAN builds in once:
      //   1) 120ms–1450ms: 6 outer devices cascade down from the sky in clockwise order
      //   2) 700ms–1720ms: Central 8-Port Switch drops into the middle with dual shockwaves
      //   3) 1180ms–1840ms: 6 radial star cables grow outward + Right LAN perimeter sweeps 360°
      //   4) 1560ms–2420ms: Sky-blue WAN Cloud pops in + dotted WAN elbow links snake out to connect both LANs!
      setLaptopConnActive(false);
      setPrinterConnActive(false);
      setPcConnActive(false);
      setLaptop2ConnActive(false);
      setPhoneConnActive(false);
      setCablesBreaking(false);
      setDevicesSeparated(true);
      setSwitchShadowVisible(true);
      setSwitchDropped(true);
      setSwitchLinksActive(true);
      setSwitchPacketsActive(true);

      setLan2CableGrowT(0);
      setLan2PacketsActive(false);
      setWanBridgeGrowT(0);
      setWanPacketsActive(false);
      playSound("whoosh");

      const easeInOutCubic = (x: number) =>
        x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

      const tSwitchSfx = window.setTimeout(() => {
        playSound("boot");
      }, 1300);

      const tLan2Cables = window.setTimeout(() => {
        const t0 = performance.now();
        const dur = 680;
        const stepCables = (now: number) => {
          const p = Math.min(1, (now - t0) / dur);
          setLan2CableGrowT(easeInOutCubic(p));
          if (p < 1) {
            rafs.push(window.requestAnimationFrame(stepCables));
          } else {
            setLan2PacketsActive(true);
          }
        };
        rafs.push(window.requestAnimationFrame(stepCables));
      }, 1180);

      const tWanBridge = window.setTimeout(() => {
        playSound("process");
        const t0 = performance.now();
        const dur = 740;
        const stepWan = (now: number) => {
          const p = Math.min(1, (now - t0) / dur);
          setWanBridgeGrowT(easeInOutCubic(p));
          if (p < 1) {
            rafs.push(window.requestAnimationFrame(stepWan));
          } else {
            setWanPacketsActive(true);
            playSound("complete");
          }
        };
        rafs.push(window.requestAnimationFrame(stepWan));
      }, 1680);

      timers.push(tSwitchSfx, tLan2Cables, tWanBridge);
    } else if (stage === 9) {
      // STAGE 9 (Step 10): Interactive LAN vs WAN Offline Lab — both LANs & WAN settle immediately!
      setLaptopConnActive(false);
      setPrinterConnActive(false);
      setPcConnActive(false);
      setLaptop2ConnActive(false);
      setPhoneConnActive(false);
      setCablesBreaking(false);
      setDevicesSeparated(true);
      sepProgressRef.current = 1;
      setSepProgress(1);
      setSwitchShadowVisible(true);
      setSwitchDropped(true);
      setSwitchLinksActive(true);
      setSwitchCableGrowT(1);
      setSwitchPacketsActive(true);
      setLan2CableGrowT(1);
      setLan2PacketsActive(true);
      setWanBridgeGrowT(1);
      setWanPacketsActive(true);

      setWanOnline(true);
      probeTimersRef.current.forEach((id) => window.clearTimeout(id));
      probeTimersRef.current = [];
      setLocalProbe((p) => ({ ...p, active: false }));
      setWanProbe((p) => ({ ...p, active: false, droppedAtCut: false }));
      setLabFeedback({
        kind: "idle",
        text: "Cut WAN, then test Print vs Ping.",
      });
      playSound("whoosh");
    } else if (stage === 10) {
      // STAGE 10 (Step 11): Cloud VPC Subnetting (10.0.0.0/16 -> 3 × /24 Tiers)
      setLaptopConnActive(false);
      setPrinterConnActive(false);
      setPcConnActive(false);
      setLaptop2ConnActive(false);
      setPhoneConnActive(false);
      setSwitchPacketsActive(false);
      setLan2PacketsActive(false);
      setWanPacketsActive(false);
      probeTimersRef.current.forEach((id) => window.clearTimeout(id));
      probeTimersRef.current = [];
      setLocalProbe((p) => ({ ...p, active: false }));
      setWanProbe((p) => ({ ...p, active: false, droppedAtCut: false }));

      setSelectedVpcTier(0);
      setVpcFlowMode("normal");
      playSound("whoosh");
    }

    prevStageRef.current = stage;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      rafs.forEach((id) => window.cancelAnimationFrame(id));
      probeTimersRef.current.forEach((id) => window.clearTimeout(id));
      probeTimersRef.current = [];
    };
  }, [stage]);

  // 3A. One-Way Blue Packet Loop #1: Router -> Host-1 Laptop
  useEffect(() => {
    if (!laptopConnActive) {
      setLaptopDotT(0);
      setArrivedAtLaptop(false);
      laptopArrivedRef.current = false;
      return;
    }

    let rafId = 0;
    const TRAVEL_MS = 1450;
    const ARRIVAL_HOLD_MS = 650;
    const CYCLE_MS = TRAVEL_MS + ARRIVAL_HOLD_MS;

    const startTime = performance.now();
    const easeInOutQuad = (x: number) =>
      x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

    const tick = (now: number) => {
      const elapsed = (now - startTime) % CYCLE_MS;
      if (elapsed < TRAVEL_MS) {
        setLaptopDotT(easeInOutQuad(elapsed / TRAVEL_MS));
        if (laptopArrivedRef.current) {
          laptopArrivedRef.current = false;
          setArrivedAtLaptop(false);
        }
      } else {
        setLaptopDotT(1);
        if (!laptopArrivedRef.current) {
          laptopArrivedRef.current = true;
          setArrivedAtLaptop(true);
          setLaptopBurstKey((k) => k + 1);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [laptopConnActive]);

  // 3B. One-Way Blue Packet Loop #2: Router -> Host-2 Network Printer
  useEffect(() => {
    if (!printerConnActive) {
      setPrinterDotT(0);
      setArrivedAtPrinter(false);
      printerArrivedRef.current = false;
      return;
    }

    let rafId = 0;
    const TRAVEL_MS = 1450;
    const ARRIVAL_HOLD_MS = 950;
    const CYCLE_MS = TRAVEL_MS + ARRIVAL_HOLD_MS;

    const startTime = performance.now();
    const easeInOutQuad = (x: number) =>
      x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

    const tick = (now: number) => {
      const elapsed = (now - startTime) % CYCLE_MS;
      if (elapsed < TRAVEL_MS) {
        setPrinterDotT(easeInOutQuad(elapsed / TRAVEL_MS));
        if (printerArrivedRef.current) {
          printerArrivedRef.current = false;
          setArrivedAtPrinter(false);
        }
      } else {
        setPrinterDotT(1);
        if (!printerArrivedRef.current) {
          printerArrivedRef.current = true;
          setArrivedAtPrinter(true);
          setPrinterBurstKey((k) => k + 1);
          setPrintJobStep((s) => (s % 6) + 1);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [printerConnActive]);

  // 3C. One-Way Blue Packet Loop #3: Router -> Host-3 Desktop PC
  useEffect(() => {
    if (!pcConnActive) {
      setPcDotT(0);
      setArrivedAtPc(false);
      pcArrivedRef.current = false;
      return;
    }

    let rafId = 0;
    const TRAVEL_MS = 1450;
    const ARRIVAL_HOLD_MS = 680;
    const CYCLE_MS = TRAVEL_MS + ARRIVAL_HOLD_MS;

    const startTime = performance.now();
    const easeInOutQuad = (x: number) =>
      x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

    const tick = (now: number) => {
      const elapsed = (now - startTime) % CYCLE_MS;
      if (elapsed < TRAVEL_MS) {
        setPcDotT(easeInOutQuad(elapsed / TRAVEL_MS));
        if (pcArrivedRef.current) {
          pcArrivedRef.current = false;
          setArrivedAtPc(false);
        }
      } else {
        setPcDotT(1);
        if (!pcArrivedRef.current) {
          pcArrivedRef.current = true;
          setArrivedAtPc(true);
          setPcBurstKey((k) => k + 1);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [pcConnActive]);

  // 3D. One-Way Blue Packet Loop #4: Router -> Host-4 Second Laptop
  useEffect(() => {
    if (!laptop2ConnActive) {
      setLaptop2DotT(0);
      setArrivedAtLaptop2(false);
      laptop2ArrivedRef.current = false;
      return;
    }

    let rafId = 0;
    const TRAVEL_MS = 1450;
    const ARRIVAL_HOLD_MS = 650;
    const CYCLE_MS = TRAVEL_MS + ARRIVAL_HOLD_MS;

    const startTime = performance.now();
    const easeInOutQuad = (x: number) =>
      x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

    const tick = (now: number) => {
      const elapsed = (now - startTime) % CYCLE_MS;
      if (elapsed < TRAVEL_MS) {
        setLaptop2DotT(easeInOutQuad(elapsed / TRAVEL_MS));
        if (laptop2ArrivedRef.current) {
          laptop2ArrivedRef.current = false;
          setArrivedAtLaptop2(false);
        }
      } else {
        setLaptop2DotT(1);
        if (!laptop2ArrivedRef.current) {
          laptop2ArrivedRef.current = true;
          setArrivedAtLaptop2(true);
          setLaptop2BurstKey((k) => k + 1);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [laptop2ConnActive]);

  // 3E. One-Way Blue Packet Loop #5: Router -> Host-5 Mobile Phone
  useEffect(() => {
    if (!phoneConnActive) {
      setPhoneDotT(0);
      setArrivedAtPhone(false);
      phoneArrivedRef.current = false;
      return;
    }

    let rafId = 0;
    const TRAVEL_MS = 1450;
    const ARRIVAL_HOLD_MS = 650;
    const CYCLE_MS = TRAVEL_MS + ARRIVAL_HOLD_MS;

    const startTime = performance.now();
    const easeInOutQuad = (x: number) =>
      x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

    const tick = (now: number) => {
      const elapsed = (now - startTime) % CYCLE_MS;
      if (elapsed < TRAVEL_MS) {
        setPhoneDotT(easeInOutQuad(elapsed / TRAVEL_MS));
        if (phoneArrivedRef.current) {
          phoneArrivedRef.current = false;
          setArrivedAtPhone(false);
        }
      } else {
        setPhoneDotT(1);
        if (!phoneArrivedRef.current) {
          phoneArrivedRef.current = true;
          setArrivedAtPhone(true);
          setPhoneBurstKey((k) => k + 1);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phoneConnActive]);

  // 3F. Stage 6 Central Switch Radial Blue Packet Loop (Switch -> All 6 Devices simultaneously once cables finish growing!)
  useEffect(() => {
    if (!switchPacketsActive) {
      setSwitchDotT(0);
      setSwitchArrived(false);
      switchArrivedRef.current = false;
      setArrivedAtLaptop(false);
      setArrivedAtPrinter(false);
      setArrivedAtPc(false);
      setArrivedAtLaptop2(false);
      setArrivedAtPhone(false);
      return;
    }

    let rafId = 0;
    const TRAVEL_MS = 1480;
    const ARRIVAL_HOLD_MS = 760;
    const CYCLE_MS = TRAVEL_MS + ARRIVAL_HOLD_MS;

    const startTime = performance.now();
    const easeInOutCubic = (x: number) =>
      x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

    const tick = (now: number) => {
      const elapsed = (now - startTime) % CYCLE_MS;
      if (elapsed < TRAVEL_MS) {
        setSwitchDotT(easeInOutCubic(elapsed / TRAVEL_MS));
        if (switchArrivedRef.current) {
          switchArrivedRef.current = false;
          setSwitchArrived(false);
          setArrivedAtLaptop(false);
          setArrivedAtPrinter(false);
          setArrivedAtPc(false);
          setArrivedAtLaptop2(false);
          setArrivedAtPhone(false);
        }
      } else {
        setSwitchDotT(1);
        if (!switchArrivedRef.current) {
          switchArrivedRef.current = true;
          setSwitchArrived(true);
          setSwitchBurstKey((k) => k + 1);
          // Trigger arrival effects on ALL 6 connected devices simultaneously!
          setArrivedAtLaptop(true);
          setArrivedAtPrinter(true);
          setArrivedAtPc(true);
          setArrivedAtLaptop2(true);
          setArrivedAtPhone(true);
          setLaptopBurstKey((k) => k + 1);
          setPrinterBurstKey((k) => k + 1);
          setPcBurstKey((k) => k + 1);
          setLaptop2BurstKey((k) => k + 1);
          setPhoneBurstKey((k) => k + 1);
          setPrintJobStep((s) => (s % 6) + 1);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [switchPacketsActive]);

  const demo = useDemoTap(
    () => {
      setPulseCount((c) => c + 1);
    },
    { delay: 1400 },
  );

  const handleRouterPress = () => {
    demo.dismiss();
    setPulseCount((c) => c + 1);
    setWifiLit((v) => !v);
    setLaptopBurstKey((k) => k + 1);
    playSound("success");
  };

  const handlePrinterPress = () => {
    demo.dismiss();
    setPrinterBurstKey((k) => k + 1);
    setPrintJobStep((s) => (s % 6) + 1);
    setArrivedAtPrinter(true);
    playSound("paper");
  };

  const handlePcPress = () => {
    demo.dismiss();
    setPcBurstKey((k) => k + 1);
    setArrivedAtPc(true);
    playSound("cascade", { count: 6, stagger: 0.05, delay: 0.02 });
  };

  const handlePhonePress = () => {
    demo.dismiss();
    setPhoneBurstKey((k) => k + 1);
    setArrivedAtPhone(true);
    playSound("notify");
  };

  const clearProbeTimers = () => {
    probeTimersRef.current.forEach((id) => window.clearTimeout(id));
    probeTimersRef.current = [];
  };

  const handleToggleWan = () => {
    clearProbeTimers();
    const next = !wanOnline;
    setWanOnline(next);
    setLocalProbe((p) => ({ ...p, active: false }));
    setWanProbe((p) => ({ ...p, active: false, droppedAtCut: false }));
    setLabFeedback(
      next
        ? {
            kind: "ok",
            text: "WAN online — LAN 2 reachable.",
          }
        : {
            kind: "fail",
            text: "WAN cut! LAN 1 stays alive offline.",
          },
    );
    playSound("toggle");
  };

  const handleTestLocalPrint = () => {
    clearProbeTimers();
    setWanProbe((p) => ({ ...p, active: false, droppedAtCut: false }));
    setLocalProbe((p) => ({ seq: p.seq + 1, active: true }));
    playSound("process");

    const tArrive = window.setTimeout(() => {
      setArrivedAtPrinter(true);
      setPrinterBurstKey((k) => k + 1);
      setPrintJobStep((s) => (s % 6) + 1);
      playSound("paper");
      setLabFeedback({
        kind: "ok",
        text: wanOnline
          ? "✓ Print OK via Switch (<1 ms)."
          : "✓ Print OK OFFLINE via Switch!",
      });
    }, 880);

    const tDone = window.setTimeout(() => {
      setLocalProbe((p) => ({ ...p, active: false }));
    }, 1350);

    probeTimersRef.current.push(tArrive, tDone);
  };

  const handleTestWanPing = () => {
    clearProbeTimers();
    setLocalProbe((p) => ({ ...p, active: false }));
    playSound("process");

    if (wanOnline) {
      setWanProbe((p) => ({
        seq: p.seq + 1,
        active: true,
        blocked: false,
        droppedAtCut: false,
      }));
      const tOk = window.setTimeout(() => {
        playSound("success");
        setLabFeedback({
          kind: "ok",
          text: "✓ WAN Ping OK → LAN 2 (42 ms).",
        });
      }, 1150);
      const tDone = window.setTimeout(() => {
        setWanProbe((p) => ({ ...p, active: false }));
      }, 1550);
      probeTimersRef.current.push(tOk, tDone);
    } else {
      setWanProbe((p) => ({
        seq: p.seq + 1,
        active: true,
        blocked: true,
        droppedAtCut: false,
      }));
      const tDrop = window.setTimeout(() => {
        setWanProbe((p) => ({ ...p, droppedAtCut: true }));
        playSound("boot");
        setLabFeedback({
          kind: "fail",
          text: "✕ Unreachable — dropped at cut WAN.",
        });
      }, 560);
      const tDone = window.setTimeout(() => {
        setWanProbe((p) => ({ ...p, active: false, droppedAtCut: false }));
      }, 1500);
      probeTimersRef.current.push(tDrop, tDone);
    }
  };

  // Stage 10 (Step 11: Cloud VPC Subnetting) Active Tier & Handlers
  const activeVpcTier = VPC_TIERS[selectedVpcTier] ?? VPC_TIERS[0];
  const handleSelectVpcTier = (idx: 0 | 1 | 2) => {
    demo.dismiss();
    setSelectedVpcTier(idx);
    playSound("toggle");
  };
  const handleTriggerVpcFlow = (mode: "normal" | "blocked") => {
    demo.dismiss();
    setVpcFlowMode(mode);
    setVpcProbeSeq((s) => s + 1);
    playSound(mode === "normal" ? "process" : "boot");
  };

  const aiming = demo.phase === "aim" || demo.phase === "press";

  // Current 2D coordinates of the 5 moving Blue Dots
  const [laptopBlueX, laptopBlueY] = LPATH_LAPTOP.pointAt(laptopDotT);
  const [printerBlueX, printerBlueY] = LPATH_PRINTER.pointAt(printerDotT);
  const [pcBlueX, pcBlueY] = LPATH_PC.pointAt(pcDotT);
  const [laptop2BlueX, laptop2BlueY] = LPATH_LAPTOP2.pointAt(laptop2DotT);
  const [phoneBlueX, phoneBlueY] = LPATH_PHONE.pointAt(phoneDotT);

  const currentJob =
    PRINT_JOBS[(printJobStep - 1) % PRINT_JOBS.length] ?? PRINT_JOBS[0]!;
  const prevJob =
    PRINT_JOBS[(printJobStep - 2 + PRINT_JOBS.length) % PRINT_JOBS.length] ??
    PRINT_JOBS[0]!;

  const printerTiming = {
    "--arrive": "60ms",
    "--feed": "750ms",
  } as CSSProperties;

  const renderLanCluster = (clip: string, isReplica: boolean) => {
    const clusterPacketsActive = isReplica
      ? lan2PacketsActive
      : switchPacketsActive;
    const isLeftSettled = stage >= 9 || (!isReplica && stage >= 7);
    const isOfflineLocalHighlight = stage === 9 && !isReplica && !wanOnline;

    return (
      <g className={isLeftSettled ? "lan-cluster-settled" : undefined}>
        {/* =================================================================
            STAGE 7–9: ANIMATED LAN PERIMETER CIRCLE + "LAN" HEADER
            Drawn behind the 3D hardware so devices sit crisply inside the LAN!
           ================================================================= */}
        {stage >= 7 && (
          <g
            className={`lan-boundary-layer${stage >= 9 || (!isReplica && stage === 8) ? " lan-boundary-settled" : ""}`}
            pointerEvents="none"
          >
            {/* 1. Soft Ambient LAN Floor Zone */}
            <ellipse
              cx={LAN_ELLIPSE_CX}
              cy={LAN_ELLIPSE_CY}
              rx={LAN_ELLIPSE_RX}
              ry={LAN_ELLIPSE_RY}
              fill={
                isOfflineLocalHighlight
                  ? "rgba(16, 185, 129, 0.075)"
                  : stage === 9 && !isReplica
                    ? "rgba(16, 185, 129, 0.045)"
                    : "rgba(59, 130, 246, 0.045)"
              }
              className="animate-lan-zone-fade"
              style={isReplica ? { animationDelay: "1450ms" } : undefined}
            />

            {/* 2. Expanding Sky-Blue Ripple Wave when the LAN Circle locks in */}
            <ellipse
              cx={LAN_ELLIPSE_CX}
              cy={LAN_ELLIPSE_CY}
              rx={LAN_ELLIPSE_RX}
              ry={LAN_ELLIPSE_RY}
              fill="none"
              stroke={isOfflineLocalHighlight ? "#10b981" : "#60a5fa"}
              strokeWidth={3.2}
              className="animate-lan-ring-pulse"
              style={isReplica ? { animationDelay: "1920ms" } : undefined}
            />

            {/* 3. Subtle Inner Flowing Dashed Track */}
            <ellipse
              cx={LAN_ELLIPSE_CX}
              cy={LAN_ELLIPSE_CY}
              rx={LAN_ELLIPSE_RX - 12}
              ry={LAN_ELLIPSE_RY - 7}
              fill="none"
              stroke={stage === 9 && !isReplica ? "#10b981" : "#3b82f6"}
              strokeOpacity={isOfflineLocalHighlight ? 0.56 : 0.38}
              strokeWidth={1.6}
              strokeDasharray="10 10"
              className="animate-lan-inner-dash"
              style={
                isReplica ? { animationDelay: "1520ms, 0ms" } : undefined
              }
            />

            {/* 4. Crisp Main Outer LAN Boundary Circle — Smoothly sweeps 360° from top */}
            <path
              d={LAN_ELLIPSE_PATH}
              pathLength={1000}
              fill="none"
              stroke={
                isOfflineLocalHighlight
                  ? "#059669"
                  : stage === 9 && !isReplica
                    ? "#0d9488"
                    : "var(--ink, #1e1b18)"
              }
              strokeWidth={isOfflineLocalHighlight ? 3.2 : 2.5}
              strokeLinecap="round"
              className="animate-lan-boundary-draw"
              style={isReplica ? { animationDelay: "1360ms" } : undefined}
            />

            {/* 5. Dual Orbiting Signal Beacons riding around the LAN Boundary */}
            <g
              className="animate-lan-zone-fade"
              style={isReplica ? { animationDelay: "1600ms" } : undefined}
            >
              <g>
                <circle
                  r={9.5}
                  fill={
                    stage === 9 && !isReplica
                      ? "rgba(16, 185, 129, 0.28)"
                      : "rgba(59, 130, 246, 0.28)"
                  }
                />
                <circle
                  r={4.8}
                  fill={stage === 9 && !isReplica ? "#10b981" : "#3b82f6"}
                  stroke="#ffffff"
                  strokeWidth={1.5}
                />
                <animateMotion
                  dur="11s"
                  repeatCount="indefinite"
                  path={LAN_ELLIPSE_PATH}
                />
              </g>
              <g>
                <circle
                  r={9.5}
                  fill={
                    stage === 9 && !isReplica
                      ? "rgba(16, 185, 129, 0.28)"
                      : "rgba(59, 130, 246, 0.28)"
                  }
                />
                <circle
                  r={4.8}
                  fill={stage === 9 && !isReplica ? "#10b981" : "#3b82f6"}
                  stroke="#ffffff"
                  strokeWidth={1.5}
                />
                <animateMotion
                  dur="11s"
                  begin="-5.5s"
                  repeatCount="indefinite"
                  path={LAN_ELLIPSE_PATH}
                />
              </g>
            </g>

            {/* 6. Bold "LAN" Title centered above the Circle */}
            <g
              transform={`translate(${LAN_ELLIPSE_CX}, ${LAN_ELLIPSE_CY - LAN_ELLIPSE_RY - 28})`}
            >
              <g
                className="animate-pill-pop"
                style={{ animationDelay: isReplica ? "1500ms" : "180ms" }}
              >
                {stage === 9 ? (
                  <>
                    <rect
                      x={isReplica ? -168 : -212}
                      y={-72}
                      width={isReplica ? 336 : 424}
                      height={34}
                      rx={17}
                      fill={
                        isReplica
                          ? wanOnline
                            ? "#e0f2fe"
                            : "#fee2e2"
                          : "#d1fae5"
                      }
                      stroke={
                        isReplica
                          ? wanOnline
                            ? "#0284c7"
                            : "#dc2626"
                          : "#059669"
                      }
                      strokeWidth={2}
                    />
                    <text
                      x={0}
                      y={-50}
                      textAnchor="middle"
                      fill={
                        isReplica
                          ? wanOnline
                            ? "#0369a1"
                            : "#b91c1c"
                          : "#065f46"
                      }
                      fontSize={16}
                      fontWeight={800}
                      letterSpacing="0.03em"
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      {isReplica
                        ? wanOnline
                          ? "● REACHABLE VIA WAN"
                          : "✕ UNREACHABLE FROM LAN 1"
                        : wanOnline
                          ? "● SWITCH + GATEWAY ONLINE"
                          : "● 100% ALIVE OFFLINE (SWITCH ACTIVE)"}
                    </text>
                    <text
                      x={0}
                      y={-4}
                      textAnchor="middle"
                      fill={
                        isReplica
                          ? wanOnline
                            ? "#4f8fe6"
                            : "#64748b"
                          : wanOnline
                            ? "#0f766e"
                            : "#047857"
                      }
                      fontSize={36}
                      fontWeight={800}
                      letterSpacing="0.03em"
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      {isReplica
                        ? "LAN 2 · REMOTE OFFICE"
                        : "LAN 1 · LOCAL (192.168.142.0/24)"}
                    </text>
                  </>
                ) : (
                  <text
                    x={0}
                    y={0}
                    textAnchor="middle"
                    fill="#4f8fe6"
                    fontSize={44}
                    fontWeight={800}
                    letterSpacing="0.05em"
                    fontFamily="'Space Grotesk', sans-serif"
                  >
                    LAN
                  </text>
                )}
              </g>
            </g>
          </g>
        )}

        {/* =================================================================
            PART 1: HOST - 1 LAPTOP (Exact Chapter 1 Laptop at Top-Right!)
           ================================================================= */}
        {stage >= 1 && (
          <g
            key="host-1-laptop-mount"
            transform={`translate(${(SEP_LAPTOP1[0] * sepProgress).toFixed(2)}, ${(SEP_LAPTOP1[1] * sepProgress).toFixed(2)})`}
          >
            {!isLeftSettled && (
              <ellipse
                cx={LAPTOP_SHADOW_X}
                cy={LAPTOP_SHADOW_Y + 10}
                rx={106}
                ry={50}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={2.8}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: isReplica
                    ? "landing-shadow-ring 950ms ease-out 210ms both"
                    : "landing-shadow-ring 950ms ease-out both",
                }}
              />
            )}

            {arrivedAtLaptop && (stage < 6 || clusterPacketsActive) && (
              <ellipse
                key={`arrival-laptop-ring-${laptopBurstKey}`}
                cx={LAPTOP_SHADOW_X}
                cy={LAPTOP_SHADOW_Y + 10}
                rx={112}
                ry={54}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={3.2}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: "landing-shadow-ring 650ms ease-out both",
                }}
              />
            )}

            <g
              className="laptop-station animate-server-descend"
              style={isReplica ? { animationDelay: "210ms" } : undefined}
            >
              <Box
                {...L_BASE}
                r={10}
                top={
                  <>
                    {[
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

                    <path
                      className="ik-detail"
                      d={`M 12 91 h ${L_BASE.w - 24}`}
                    />

                    <g transform="translate(14, 95)">
                      <rect
                        x={0}
                        y={0}
                        width={112}
                        height={40}
                        rx={6}
                        fill={arrivedAtLaptop ? "#dbeafe" : "#f6ebd1"}
                        stroke={arrivedAtLaptop ? "#2563eb" : "#1e1b18"}
                        strokeWidth={arrivedAtLaptop ? 1.8 : 1.3}
                      />
                      <text
                        x={56}
                        y={13}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={8.2}
                        fontWeight={800}
                        fontFamily="'Space Grotesk', sans-serif"
                      >
                        {HOST_1_LAPTOP.title}
                      </text>
                      <rect
                        x={7}
                        y={18.5}
                        width={98}
                        height={16.5}
                        rx={4}
                        fill={arrivedAtLaptop ? "#93c5fd" : "#e7bfd7"}
                        stroke="#1e1b18"
                        strokeWidth={0.9}
                      />
                      <text
                        x={56}
                        y={29.5}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={7.2}
                        fontWeight={700}
                        fontFamily="'DM Mono', monospace"
                      >
                        {`IP = ${HOST_1_LAPTOP.ip}`}
                      </text>
                    </g>
                  </>
                }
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
                  <path
                    className="ik-detail"
                    d={`M${L_DECK.w / 2 - 9} 1.4h18`}
                  />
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
                    <circle
                      cx={54}
                      cy={3.5}
                      r={1.2}
                      fill={arrivedAtLaptop ? "#3b82f6" : "#94a3b8"}
                    />
                  </>
                }
              />

              <Box
                {...L_LID}
                r={2}
                front={
                  <>
                    <defs>
                      <clipPath id={`${clip}-laptop-screen`}>
                        <rect
                          x={L_SCREEN.x}
                          y={L_SCREEN.y}
                          width={L_SCREEN.w}
                          height={L_SCREEN.h}
                          rx={3}
                        />
                      </clipPath>
                    </defs>
                    <circle
                      className="ik-fill"
                      cx={L_LID.w / 2}
                      cy={2.5}
                      r={0.9}
                    />
                    <rect
                      className="ik-screen"
                      x={L_SCREEN.x}
                      y={L_SCREEN.y}
                      width={L_SCREEN.w}
                      height={L_SCREEN.h}
                      rx={3}
                    />
                    <g clipPath={`url(#${clip}-laptop-screen)`}>
                      <rect
                        x={L_SCREEN.x}
                        y={L_SCREEN.y}
                        width={L_SCREEN.w}
                        height={L_SCREEN.h}
                        fill={arrivedAtLaptop ? "#0369a1" : "#0284c7"}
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
                        stroke={arrivedAtLaptop ? "#38bdf8" : "none"}
                        strokeWidth={arrivedAtLaptop ? 1.5 : 0}
                      />
                      <circle
                        cx={L_SCREEN.x + 29}
                        cy={L_SCREEN.y + 8.5}
                        r={1.1}
                        fill="#ef4444"
                      />
                      <circle
                        cx={L_SCREEN.x + 32.5}
                        cy={L_SCREEN.y + 8.5}
                        r={1.1}
                        fill="#f59e0b"
                      />
                      <circle
                        cx={L_SCREEN.x + 36}
                        cy={L_SCREEN.y + 8.5}
                        r={1.1}
                        fill="#10b981"
                      />
                      <rect
                        x={L_SCREEN.x + 28}
                        y={L_SCREEN.y + 12}
                        width={L_SCREEN.w - 35}
                        height={7}
                        rx={1.2}
                        fill={arrivedAtLaptop ? "#3b82f6" : "#818cf8"}
                      />
                      {[0, 1, 2].map((row) => (
                        <g key={row} transform={`translate(0, ${row * 5.2})`}>
                          <circle
                            cx={L_SCREEN.x + 31}
                            cy={L_SCREEN.y + 23.5}
                            r={1.4}
                            fill={arrivedAtLaptop ? "#3b82f6" : "#ec4899"}
                          />
                          <rect
                            x={L_SCREEN.x + 35}
                            y={L_SCREEN.y + 22.4}
                            width={18}
                            height={2.2}
                            rx={1}
                            fill={arrivedAtLaptop ? "#93c5fd" : "#bae6fd"}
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
                        r={1.9}
                        fill={arrivedAtLaptop ? "#38bdf8" : "#3b82f6"}
                      />
                      <text
                        x={L_SCREEN.x + L_SCREEN.w / 2 + 3}
                        y={L_SCREEN.y + L_SCREEN.h - 2.2}
                        fill={arrivedAtLaptop ? "#7dd3fc" : "#f8fafc"}
                        fontSize={4.3}
                        fontWeight={700}
                        textAnchor="middle"
                        fontFamily="'DM Mono', monospace"
                      >
                        {arrivedAtLaptop
                          ? `PACKET OK · .142.2`
                          : `IP ${HOST_1_LAPTOP.ip}`}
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
                      fill={arrivedAtLaptop ? "#3b82f6" : "#94a3b8"}
                    />
                    <path className="ik-detail" d={`M4 5v${L_KEY.d - 10}`} />
                  </>
                }
                side={
                  <path
                    className="ik-detail"
                    d={`M3 ${L_KEY.h / 2}h${L_KEY.d - 6}`}
                  />
                }
              />
              {arrivedAtLaptop && (
                <Ripple
                  key={`ripple-arrive-${laptopBurstKey}`}
                  x={L_DISC.x}
                  y={L_DISC.y}
                  z={L_DISC.z}
                  w={L_DISC.w}
                  d={L_DISC.d}
                  r={L_DISC.w / 2}
                />
              )}
              <Press
                label="Ping Default Gateway from Host-1 Laptop"
                onPress={handleRouterPress}
                data-hot={arrivedAtLaptop}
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
          </g>
        )}

        {/* =================================================================
            PART 2: L-ELBOW CONNECTION #1 (Router -> Host-1 Laptop)
           ================================================================= */}
        {stage >= 1 && (laptopConnActive || cablesBreaking) && (
          <g className="lan-connection-laptop">
            <path
              className={
                cablesBreaking
                  ? "animate-lan-cable-break"
                  : "animate-lan-cable-draw"
              }
              d={`M ${LPATH_LAPTOP.p0x} ${LPATH_LAPTOP.p0y} L ${LPATH_LAPTOP.p1x} ${LPATH_LAPTOP.p1y} L ${LPATH_LAPTOP.endX} ${LPATH_LAPTOP.endY}`}
              fill="none"
              stroke={cablesBreaking ? "#dc2626" : "var(--ink, #111111)"}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {cablesBreaking ? (
              <circle
                cx={LPATH_LAPTOP.p0x}
                cy={LPATH_LAPTOP.p0y}
                r={12}
                fill="none"
                stroke="#ef4444"
                strokeWidth={2}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: "landing-shadow-ring 480ms ease-out both",
                }}
              />
            ) : (
              <>
                <g
                  transform={`translate(${LPATH_LAPTOP.p2x}, ${LPATH_LAPTOP.p2y}) rotate(${
                    (Math.atan2(LPATH_LAPTOP.s2uy, LPATH_LAPTOP.s2ux) * 180) /
                    Math.PI
                  })`}
                >
                  <path
                    d="M 0 0 L -11 -5.8 L -8.5 0 L -11 5.8 Z"
                    fill="var(--ink, #111111)"
                    stroke="var(--ink, #111111)"
                    strokeWidth={1.2}
                    strokeLinejoin="round"
                  />
                </g>
                {LPATH_LAPTOP.waypoints.map(([wx, wy], i) => (
                  <circle
                    key={`wp1-${i}`}
                    cx={wx}
                    cy={wy}
                    r={3.4}
                    fill="#3b82f6"
                    opacity={0.55}
                  />
                ))}
                {arrivedAtLaptop && (
                  <Signal
                    key={`sig-arrive-laptop-${laptopBurstKey}`}
                    points={SIGNAL_TO_LAPTOP}
                    duration={580}
                  />
                )}
                {arrivedAtLaptop && (
                  <g
                    key={`tip-burst-laptop-${laptopBurstKey}`}
                    transform={`translate(${LPATH_LAPTOP.p2x}, ${LPATH_LAPTOP.p2y})`}
                  >
                    <circle
                      cx={0}
                      cy={0}
                      r={14}
                      fill="rgba(59, 130, 246, 0.25)"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "center",
                        animation: "landing-shadow-ring 600ms ease-out both",
                      }}
                    />
                    <circle cx={0} cy={0} r={6} fill="#60a5fa" opacity={0.8} />
                  </g>
                )}
                <circle
                  cx={laptopBlueX}
                  cy={laptopBlueY}
                  r={10.5}
                  fill="rgba(59, 130, 246, 0.32)"
                />
                <circle
                  cx={laptopBlueX}
                  cy={laptopBlueY}
                  r={5.8}
                  fill="#2563eb"
                  stroke="#ffffff"
                  strokeWidth={1.8}
                />
                <circle
                  cx={laptopBlueX - 1.5}
                  cy={laptopBlueY - 1.5}
                  r={1.5}
                  fill="#ffffff"
                  opacity={0.9}
                />
              </>
            )}
          </g>
        )}

        {/* =================================================================
            PART 3: CENTRAL DEFAULT GATEWAY ROUTER (IP = 192.168.142.1)
           ================================================================= */}
        <g
          key="default-gateway-router-mount"
          transform={`translate(${(SEP_ROUTER[0] * sepProgress).toFixed(2)}, ${(SEP_ROUTER[1] * sepProgress).toFixed(2)})`}
        >
        {!isLeftSettled && (
          <ellipse
            key={isReplica ? "ring-replica" : `ring-${pulseCount}`}
            cx={ROUTER_SHADOW_X}
            cy={ROUTER_SHADOW_Y + 10}
            rx={102}
            ry={48}
            fill="none"
            stroke="#3b82f6"
            strokeWidth={2.8}
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
              animation: isReplica
                ? "landing-shadow-ring 950ms ease-out 120ms both"
                : "landing-shadow-ring 950ms ease-out both",
            }}
          />
        )}

        {switchArrived && clusterPacketsActive && (
          <ellipse
            key={`arrival-router-ring-${switchBurstKey}`}
            cx={ROUTER_SHADOW_X}
            cy={ROUTER_SHADOW_Y + 10}
            rx={110}
            ry={52}
            fill="none"
            stroke="#3b82f6"
            strokeWidth={3.2}
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
              animation: "landing-shadow-ring 650ms ease-out both",
            }}
          />
        )}

        <g
          className="animate-server-descend"
          style={isReplica ? { animationDelay: "120ms" } : undefined}
        >
          <Box
            {...R_BASE}
            r={12}
            top={
              <>
                {[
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

                <path
                  className="ik-detail"
                  d={`M 12 91 h ${R_BASE.w - 24}`}
                />

                <g transform="translate(14, 96)">
                  <rect
                    x={0}
                    y={0}
                    width={94}
                    height={42}
                    rx={6}
                    fill={switchArrived ? "#dbeafe" : "#f6ebd1"}
                    stroke={switchArrived ? "#2563eb" : "#1e1b18"}
                    strokeWidth={switchArrived ? 1.8 : 1.3}
                  />
                  <text
                    x={47}
                    y={13.5}
                    textAnchor="middle"
                    fill="#1e1b18"
                    fontSize={8.2}
                    fontWeight={800}
                    fontFamily="'Space Grotesk', sans-serif"
                    letterSpacing="0.02em"
                  >
                    {GATEWAY_INFO.title}
                  </text>

                  <rect
                    x={6}
                    y={19.5}
                    width={82}
                    height={17}
                    rx={4}
                    fill={switchArrived ? "#93c5fd" : "#e7bfd7"}
                    stroke="#1e1b18"
                    strokeWidth={0.9}
                  />
                  <text
                    x={47}
                    y={30.8}
                    textAnchor="middle"
                    fill="#1e1b18"
                    fontSize={7.1}
                    fontWeight={700}
                    fontFamily="'DM Mono', monospace"
                  >
                    {`IP = ${GATEWAY_INFO.ip}`}
                  </text>
                </g>
              </>
            }
            front={
              <path
                className="ik-detail"
                d={`M ${R_BASE.w / 2 - 18} 4.5 h 36`}
              />
            }
          />

          <Box {...R_ANT_L_BASE} r={2} className="router-dark-chassis" />
          <Box
            {...R_ANT_L_MAST}
            r={2}
            className="router-dark-chassis"
            front={
              <>
                <line
                  x1={2}
                  y1={8}
                  x2={6}
                  y2={8}
                  stroke="#60a5fa"
                  strokeWidth={1.2}
                />
                <line
                  x1={2}
                  y1={13}
                  x2={6}
                  y2={13}
                  stroke="#3b82f6"
                  strokeWidth={1.2}
                />
              </>
            }
          />

          <Box {...R_ANT_R_BASE} r={2} className="router-dark-chassis" />
          <Box
            {...R_ANT_R_MAST}
            r={2}
            className="router-dark-chassis"
            front={
              <>
                <line
                  x1={2}
                  y1={8}
                  x2={6}
                  y2={8}
                  stroke="#60a5fa"
                  strokeWidth={1.2}
                />
                <line
                  x1={2}
                  y1={13}
                  x2={6}
                  y2={13}
                  stroke="#3b82f6"
                  strokeWidth={1.2}
                />
              </>
            }
          />

          <Box {...R_FOOT_BL} r={2} className="router-dark-chassis" />
          <Box {...R_FOOT_BR} r={2} className="router-dark-chassis" />
          <Box {...R_FOOT_FL} r={2} className="router-dark-chassis" />
          <Box {...R_FOOT_FR} r={2} className="router-dark-chassis" />

          <Box
            {...R_BODY}
            r={8}
            className="router-dark-chassis"
            front={
              <>
                <defs>
                  <clipPath id={`${clip}-router-lcd`}>
                    <rect x={88} y={4} width={42} height={12} rx={2} />
                  </clipPath>
                </defs>

                <circle
                  cx={15}
                  cy={10}
                  r={3.6}
                  fill="#ffffff"
                  stroke="#38bdf8"
                  strokeWidth={1.2}
                />

                {[0, 1, 2, 3].map((idx) => (
                  <circle
                    key={`led-${idx}`}
                    cx={34 + idx * 12.5}
                    cy={10}
                    r={2.2}
                    fill={
                      idx === 0
                        ? "#10b981"
                        : idx === 1
                          ? "#38bdf8"
                          : "#f8fafc"
                    }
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
                <g clipPath={`url(#${clip}-router-lcd)`}>
                  <text
                    x={109}
                    y={9}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize={3.6}
                    fontWeight={700}
                    fontFamily="'DM Mono', monospace"
                  >
                    GATEWAY /24
                  </text>
                  <text
                    x={109}
                    y={14.2}
                    textAnchor="middle"
                    fill="#38bdf8"
                    fontSize={4.2}
                    fontWeight={700}
                    fontFamily="'DM Mono', monospace"
                  >
                    .142.1
                  </text>
                </g>
              </>
            }
            side={
              <>
                {Array.from({ length: 5 }, (_, k) => (
                  <g key={`lan-port-${k}`}>
                    <rect
                      x={9 + k * 10}
                      y={6.5}
                      width={7.2}
                      height={7}
                      rx={0.9}
                      fill="#0f172a"
                      stroke="#475569"
                      strokeWidth={0.7}
                    />
                    <circle
                      cx={12.6 + k * 10}
                      cy={4.2}
                      r={1.1}
                      fill={
                        (k === 0 && laptopConnActive) ||
                        (k === 1 && printerConnActive) ||
                        (k === 2 && pcConnActive)
                          ? "#3b82f6"
                          : "#10b981"
                      }
                    />
                  </g>
                ))}
              </>
            }
          />

          <Box
            {...R_TOP_DECK}
            r={7}
            className="router-silver-top"
            top={
              <>
                <rect
                  className="ik-detail"
                  x={6}
                  y={6}
                  width={R_TOP_DECK.w - 12}
                  height={R_TOP_DECK.d - 12}
                  rx={4.5}
                />
                {Array.from({ length: 4 }, (_, k) => (
                  <path
                    key={`vent-l-${k}`}
                    className="ik-detail"
                    d={`M 14 ${15 + k * 10.5} h 24`}
                  />
                ))}
                {Array.from({ length: 4 }, (_, k) => (
                  <path
                    key={`vent-r-${k}`}
                    className="ik-detail"
                    d={`M ${R_TOP_DECK.w - 38} ${15 + k * 10.5} h 24`}
                  />
                ))}
                <g
                  transform={`translate(${R_TOP_DECK.w / 2}, ${R_TOP_DECK.d / 2})`}
                >
                  <circle
                    cx={0}
                    cy={0}
                    r={13.5}
                    fill="#f8fafc"
                    stroke="#1e1b18"
                    strokeWidth={1.4}
                  />
                  <text
                    x={0}
                    y={2.5}
                    textAnchor="middle"
                    fill="#1e1b18"
                    fontSize={7.2}
                    fontWeight={800}
                    fontFamily="'Space Grotesk', sans-serif"
                  >
                    LAN
                  </text>
                </g>
              </>
            }
          />

          {!aiming ? <Ripple {...R_KEY} r={5} /> : null}
          <Press
            label="Pulse Default Gateway Wi-Fi Signal"
            onPress={handleRouterPress}
            data-hot={wifiLit}
          >
            <g>
              <Box
                {...R_KEY}
                r={5}
                top={
                  <>
                    <text
                      className="ik-label fw-key"
                      x={4.5}
                      y={14.2}
                      style={{ fontSize: "6.1px", letterSpacing: "0.06em" }}
                    >
                      GATEWAY
                    </text>
                    <circle
                      cx={R_KEY.w - 6.5}
                      cy={R_KEY.d / 2}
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
            transform={`translate(${WIFI_ORIGIN_X}, ${WIFI_ORIGIN_Y})`}
            style={{ cursor: "pointer" }}
            onClick={handleRouterPress}
          >
            <circle
              cx={0}
              cy={0}
              r={4.5}
              fill="#2563eb"
              stroke="#ffffff"
              strokeWidth={1.2}
            />
            <path
              d="M -13 -9 A 17 17 0 0 1 13 -9"
              fill="none"
              stroke="#3b82f6"
              strokeWidth={4}
              strokeLinecap="round"
            />
            <path
              d="M -23 -18 A 29 29 0 0 1 23 -18"
              fill="none"
              stroke="#60a5fa"
              strokeWidth={4}
              strokeLinecap="round"
            />
            <path
              d="M -33 -27 A 41 41 0 0 1 33 -27"
              fill="none"
              stroke="#93c5fd"
              strokeWidth={4}
              strokeLinecap="round"
            />
          </g>
        </g>
        </g>

        {/* =================================================================
            PART 4: L-ELBOW CONNECTION #3 (Router -> Host-3 Desktop PC)
           ================================================================= */}
        {stage >= 3 && (pcConnActive || cablesBreaking) && (
          <g className="lan-connection-pc">
            {/* Solid Black L-Shaped Elbow Path from Router -> Elbow Corner -> Host-3 Desktop PC */}
            <path
              className={
                cablesBreaking
                  ? "animate-lan-cable-break"
                  : "animate-lan-cable-draw"
              }
              d={`M ${LPATH_PC.p0x} ${LPATH_PC.p0y} L ${LPATH_PC.p1x} ${LPATH_PC.p1y} L ${LPATH_PC.endX} ${LPATH_PC.endY}`}
              fill="none"
              stroke={cablesBreaking ? "#dc2626" : "var(--ink, #111111)"}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {cablesBreaking ? (
              <circle
                cx={LPATH_PC.p0x}
                cy={LPATH_PC.p0y}
                r={12}
                fill="none"
                stroke="#ef4444"
                strokeWidth={2}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: "landing-shadow-ring 480ms ease-out both",
                }}
              />
            ) : (
              <>
                {/* Solid Black Arrowhead pointing into Host-3 PC's base */}
                <g
                  transform={`translate(${LPATH_PC.p2x}, ${LPATH_PC.p2y}) rotate(${
                    (Math.atan2(LPATH_PC.s2uy, LPATH_PC.s2ux) * 180) / Math.PI
                  })`}
                >
                  <path
                    d="M 0 0 L -11 -5.8 L -8.5 0 L -11 5.8 Z"
                    fill="var(--ink, #111111)"
                    stroke="var(--ink, #111111)"
                    strokeWidth={1.2}
                    strokeLinejoin="round"
                  />
                </g>

                {/* Subtle Blue Waypoint Nodes along the PC L-Elbow Line */}
                {LPATH_PC.waypoints.map(([wx, wy], i) => (
                  <circle
                    key={`wp3-${i}`}
                    cx={wx}
                    cy={wy}
                    r={3.4}
                    fill="#3b82f6"
                    opacity={0.55}
                  />
                ))}

                {/* 3D Signal burst into the PC Server Rack when the Blue Dot arrives */}
                {arrivedAtPc && (
                  <Signal
                    key={`sig-arrive-pc-${pcBurstKey}`}
                    points={SIGNAL_TO_PC}
                    duration={580}
                  />
                )}

                {/* Arrival Impact Burst Rings at the PC Arrowhead Tip */}
                {arrivedAtPc && (
                  <g
                    key={`tip-burst-pc-${pcBurstKey}`}
                    transform={`translate(${LPATH_PC.p2x}, ${LPATH_PC.p2y})`}
                  >
                    <circle
                      cx={0}
                      cy={0}
                      r={14}
                      fill="rgba(59, 130, 246, 0.25)"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "center",
                        animation: "landing-shadow-ring 600ms ease-out both",
                      }}
                    />
                    <circle cx={0} cy={0} r={6} fill="#60a5fa" opacity={0.8} />
                  </g>
                )}

                {/* Main Animated Blue Packet Dot moving ONLY towards the Desktop PC! */}
                <circle
                  cx={pcBlueX}
                  cy={pcBlueY}
                  r={10.5}
                  fill="rgba(59, 130, 246, 0.32)"
                />
                <circle
                  cx={pcBlueX}
                  cy={pcBlueY}
                  r={5.8}
                  fill="#2563eb"
                  stroke="#ffffff"
                  strokeWidth={1.8}
                />
                <circle
                  cx={pcBlueX - 1.5}
                  cy={pcBlueY - 1.5}
                  r={1.5}
                  fill="#ffffff"
                  opacity={0.9}
                />
              </>
            )}
          </g>
        )}

        {/* =================================================================
            PART 5: HOST - 3 DESKTOP PC (Exact Chapter 1 DNS Server Rack geometry,
                    renamed as DESKTOP PC with Host - 3 · IP = 192.168.142.4!)
           ================================================================= */}
        {stage >= 3 && (
          <g
            key="host-3-pc-mount"
            transform={`translate(${(SEP_PC[0] * sepProgress).toFixed(2)}, ${(SEP_PC[1] * sepProgress).toFixed(2)})`}
          >
            {/* Initial Landing Shadow Ring under the Desktop PC */}
            {!isLeftSettled && (
              <ellipse
                cx={PC_SHADOW_X}
                cy={PC_SHADOW_Y + 12}
                rx={106}
                ry={50}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={2.8}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: isReplica
                    ? "landing-shadow-ring 950ms ease-out 570ms both"
                    : "landing-shadow-ring 950ms ease-out both",
                }}
              />
            )}

            {/* Arrival Pulse Ring under the Desktop PC when the Blue Dot arrives! */}
            {arrivedAtPc && (stage < 6 || clusterPacketsActive) && (
              <ellipse
                key={`arrival-pc-ring-${pcBurstKey}`}
                cx={PC_SHADOW_X}
                cy={PC_SHADOW_Y + 12}
                rx={114}
                ry={54}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={3.2}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: "landing-shadow-ring 650ms ease-out both",
                }}
              />
            )}

            <g
              className="pc-rack-station animate-server-descend"
              style={isReplica ? { animationDelay: "570ms" } : undefined}
            >
              {/* PC Floor Base with Integrated "Host - 3 · IP = 192.168.142.4" Plaque on the Base Apron */}
              <Box
                {...PC_BASE}
                r={10}
                top={
                  <>
                    {[
                      [8, 8],
                      [PC_BASE.w - 8, 8],
                      [8, PC_BASE.d - 8],
                      [PC_BASE.w - 8, PC_BASE.d - 8],
                    ].map(([cx, cy]) => (
                      <circle
                        key={`pcb-${cx}-${cy}`}
                        className="ik-fill"
                        cx={cx}
                        cy={cy}
                        r={1.7}
                      />
                    ))}

                    <path
                      className="ik-detail"
                      d={`M 12 91 h ${PC_BASE.w - 24}`}
                    />

                    {/* Integrated Nameplate on the PC Base — lights up blue when packet arrives! */}
                    <g transform="translate(14, 96)">
                      <rect
                        x={0}
                        y={0}
                        width={94}
                        height={42}
                        rx={6}
                        fill={arrivedAtPc ? "#dbeafe" : "#f6ebd1"}
                        stroke={arrivedAtPc ? "#2563eb" : "#1e1b18"}
                        strokeWidth={arrivedAtPc ? 1.8 : 1.3}
                      />
                      <text
                        x={47}
                        y={13.5}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={8.2}
                        fontWeight={800}
                        fontFamily="'Space Grotesk', sans-serif"
                      >
                        {HOST_3_PC.title}
                      </text>
                      <rect
                        x={6}
                        y={19.5}
                        width={82}
                        height={17}
                        rx={4}
                        fill={arrivedAtPc ? "#93c5fd" : "#e7bfd7"}
                        stroke="#1e1b18"
                        strokeWidth={0.9}
                      />
                      <text
                        x={47}
                        y={30.8}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={7.1}
                        fontWeight={700}
                        fontFamily="'DM Mono', monospace"
                      >
                        {`IP = ${HOST_3_PC.ip}`}
                      </text>
                    </g>
                  </>
                }
              />

              {/* Rack Plinth & Left Rail Post */}
              <Box
                {...PC_PLINTH}
                r={3}
                front={
                  <path className="ik-detail" d={`M4 3h${PC_RACK.w - 8}`} />
                }
              />
              <Box {...PC_LEFT} r={1.5} front={<RackHoles />} />

              {/* Lower Storage / NVMe Blade */}
              <Box
                {...PC_LOWER}
                r={1.5}
                front={
                  <>
                    <circle
                      cx={8}
                      cy={PC_LOWER.h / 2}
                      r={2.2}
                      fill={arrivedAtPc ? "#3b82f6" : "#10b981"}
                    />
                    <circle
                      cx={15}
                      cy={PC_LOWER.h / 2}
                      r={1.4}
                      fill="#f59e0b"
                    />
                    {Array.from({ length: 15 }, (_, k) => (
                      <path
                        key={k}
                        className="ik-detail"
                        d={`M${28 + k * 5.6} 3v${PC_LOWER.h - 6}`}
                      />
                    ))}
                  </>
                }
              />

              {/* Main Gold Workstation PC Engine (Exact DNS Server unit renamed to DESKTOP PC!) */}
              <Box
                {...PC_CORE}
                r={2}
                className="dns-gold-unit"
                front={
                  <>
                    <defs>
                      <clipPath id={`${clip}-pc-lcd`}>
                        <rect
                          x={PC_LCD.x}
                          y={PC_LCD.y}
                          width={PC_LCD.w}
                          height={PC_LCD.h}
                          rx={2.2}
                        />
                      </clipPath>
                    </defs>
                    <path
                      className="ik-detail"
                      d={`M2.5 6v${PC_CORE.h - 12}M${PC_CORE.w - 2.5} 6v${PC_CORE.h - 12}`}
                    />
                    <rect
                      x={PC_LCD.x}
                      y={PC_LCD.y}
                      width={PC_LCD.w}
                      height={PC_LCD.h}
                      rx={2.2}
                      fill="#18181b"
                      stroke="#27272a"
                      strokeWidth={1}
                    />
                    <g clipPath={`url(#${clip}-pc-lcd)`}>
                      <text
                        x={PC_LCD.x + 4}
                        y={PC_LCD.y + 6.5}
                        fontSize={4.6}
                        fontWeight={700}
                        fill="#a1a1aa"
                        fontFamily="'DM Mono', monospace"
                      >
                        {arrivedAtPc ? "PACKET RX OK" : "WORKSTATION"}
                      </text>
                      <text
                        x={PC_LCD.x + 4}
                        y={PC_LCD.y + 14.8}
                        fontSize={5.5}
                        fontWeight={700}
                        fill={arrivedAtPc ? "#60a5fa" : "#34d399"}
                        fontFamily="'DM Mono', monospace"
                      >
                        {HOST_3_PC.ip}
                      </text>
                    </g>
                    <circle
                      cx={75}
                      cy={10}
                      r={2.5}
                      fill={arrivedAtPc ? "#3b82f6" : "#10b981"}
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
                      letterSpacing="0.05em"
                    >
                      DESKTOP PC
                    </text>
                    {Array.from({ length: 11 }, (_, k) => (
                      <path
                        key={k}
                        className="ik-detail"
                        d={`M${74 + k * 3.5} 16v6`}
                      />
                    ))}
                    {PC_PORTS.map((port) => {
                      const lampColor = port.activePort
                        ? arrivedAtPc
                          ? "#3b82f6"
                          : "#10b981"
                        : "#a8a093";
                      return (
                        <g key={port.k}>
                          <circle
                            cx={port.x + PC_SOCKET.w / 2}
                            cy={28.5}
                            r={1.8}
                            fill={lampColor}
                            stroke="#1e1b18"
                            strokeWidth={0.5}
                          />
                          <rect
                            className="ik-well"
                            x={port.x}
                            y={PC_SOCKET.y}
                            width={PC_SOCKET.w}
                            height={PC_SOCKET.h}
                            rx={0.9}
                          />
                          <path
                            className="ik-detail"
                            d={`M${port.x + 3} ${PC_SOCKET.y + PC_SOCKET.h}v-1.8h3.2v1.8`}
                          />
                          {port.activePort ? (
                            <path
                              className="ik-detail"
                              d={`M${port.x + PC_SOCKET.w / 2} ${PC_SOCKET.y + PC_SOCKET.h + 1.6}l1.8 3h-3.6z`}
                            />
                          ) : null}
                        </g>
                      );
                    })}
                  </>
                }
              />

              {/* Right Rail Post & Gold Top Cap */}
              <Box
                {...PC_RIGHT}
                r={1.5}
                front={<RackHoles />}
                side={
                  <>
                    {Array.from({ length: 9 }, (_, k) => (
                      <path
                        key={k}
                        className="ik-detail"
                        d={`M7 ${9 + k * 4.5}h${PC_RACK.d - 14}`}
                      />
                    ))}
                    <rect
                      className="ik-well"
                      x={7}
                      y={PC_RIGHT.h - 11}
                      width={9}
                      height={5.5}
                      rx={1}
                    />
                  </>
                }
              />
              <Box
                {...PC_CAP}
                r={3.5}
                className="dns-gold-unit"
                top={
                  <>
                    <rect
                      className="ik-detail"
                      x={7}
                      y={5}
                      width={PC_RACK.w - 14}
                      height={PC_RACK.d - 10}
                      rx={3}
                    />
                    {Array.from({ length: 4 }, (_, k) => (
                      <path
                        key={`pclv-${k}`}
                        className="ik-detail"
                        d={`M15 ${11 + k * 6.5}h26`}
                      />
                    ))}
                    <g
                      transform={`translate(${PC_RACK.w / 2}, ${PC_RACK.d / 2})`}
                    >
                      <circle
                        cx={0}
                        cy={0}
                        r={12}
                        fill="#fff7df"
                        stroke="#1e1b18"
                        strokeWidth={1.5}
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
                        PC
                      </text>
                    </g>
                    {Array.from({ length: 4 }, (_, k) => (
                      <path
                        key={`pcrv-${k}`}
                        className="ik-detail"
                        d={`M${PC_RACK.w - 41} ${11 + k * 6.5}h26`}
                      />
                    ))}
                  </>
                }
              />

              {/* Pressable Hardware Switch Key on the Right Side of the PC Base */}
              <Press
                label="Ping Desktop PC"
                onPress={handlePcPress}
                data-hot={arrivedAtPc}
              >
                <g>
                  <Box
                    {...PC_KEY}
                    r={5}
                    top={
                      <>
                        <text
                          className="ik-label fw-key"
                          x={5}
                          y={14.5}
                          style={{ fontSize: "6.4px" }}
                        >
                          {arrivedAtPc ? "RX OK" : "PC .4"}
                        </text>
                        <circle
                          cx={PC_KEY.w - 7.5}
                          cy={PC_KEY.d / 2}
                          r={3}
                          fill={arrivedAtPc ? "#3b82f6" : "#10b981"}
                          stroke="#1e1b18"
                          strokeWidth={1}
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
            PART 5B: L-ELBOW CONNECTION #4 (Router -> Host-4 Second Laptop)
           ================================================================= */}
        {stage >= 4 && (laptop2ConnActive || cablesBreaking) && (
          <g className="lan-connection-laptop2">
            <path
              className={
                cablesBreaking
                  ? "animate-lan-cable-break"
                  : "animate-lan-cable-draw"
              }
              d={`M ${LPATH_LAPTOP2.p0x} ${LPATH_LAPTOP2.p0y} L ${LPATH_LAPTOP2.p1x} ${LPATH_LAPTOP2.p1y} L ${LPATH_LAPTOP2.endX} ${LPATH_LAPTOP2.endY}`}
              fill="none"
              stroke={cablesBreaking ? "#dc2626" : "var(--ink, #111111)"}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {cablesBreaking ? (
              <circle
                cx={LPATH_LAPTOP2.p0x}
                cy={LPATH_LAPTOP2.p0y}
                r={12}
                fill="none"
                stroke="#ef4444"
                strokeWidth={2}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: "landing-shadow-ring 480ms ease-out both",
                }}
              />
            ) : (
              <>
                <g
                  transform={`translate(${LPATH_LAPTOP2.p2x}, ${LPATH_LAPTOP2.p2y}) rotate(${
                    (Math.atan2(LPATH_LAPTOP2.s2uy, LPATH_LAPTOP2.s2ux) * 180) /
                    Math.PI
                  })`}
                >
                  <path
                    d="M 0 0 L -11 -5.8 L -8.5 0 L -11 5.8 Z"
                    fill="var(--ink, #111111)"
                    stroke="var(--ink, #111111)"
                    strokeWidth={1.2}
                    strokeLinejoin="round"
                  />
                </g>
                {LPATH_LAPTOP2.waypoints.map(([wx, wy], i) => (
                  <circle
                    key={`wp4-${i}`}
                    cx={wx}
                    cy={wy}
                    r={3.4}
                    fill="#3b82f6"
                    opacity={0.55}
                  />
                ))}
                {arrivedAtLaptop2 && (
                  <Signal
                    key={`sig-arrive-laptop2-${laptop2BurstKey}`}
                    points={SIGNAL_TO_LAPTOP2}
                    duration={580}
                  />
                )}
                {arrivedAtLaptop2 && (
                  <g
                    key={`tip-burst-laptop2-${laptop2BurstKey}`}
                    transform={`translate(${LPATH_LAPTOP2.p2x}, ${LPATH_LAPTOP2.p2y})`}
                  >
                    <circle
                      cx={0}
                      cy={0}
                      r={14}
                      fill="rgba(59, 130, 246, 0.25)"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "center",
                        animation: "landing-shadow-ring 600ms ease-out both",
                      }}
                    />
                    <circle cx={0} cy={0} r={6} fill="#60a5fa" opacity={0.8} />
                  </g>
                )}
                <circle
                  cx={laptop2BlueX}
                  cy={laptop2BlueY}
                  r={10.5}
                  fill="rgba(59, 130, 246, 0.32)"
                />
                <circle
                  cx={laptop2BlueX}
                  cy={laptop2BlueY}
                  r={5.8}
                  fill="#2563eb"
                  stroke="#ffffff"
                  strokeWidth={1.8}
                />
                <circle
                  cx={laptop2BlueX - 1.5}
                  cy={laptop2BlueY - 1.5}
                  r={1.5}
                  fill="#ffffff"
                  opacity={0.9}
                />
              </>
            )}
          </g>
        )}

        {/* =================================================================
            PART 5C: HOST - 4 SECOND LAPTOP (Exact Chapter 1 Laptop at Lower-Right!)
                     With "Host - 4 · IP = 192.168.142.5" engraved on its base!
           ================================================================= */}
        {stage >= 4 && (
          <g
            key="host-4-laptop2-mount"
            transform={`translate(${(SEP_LAPTOP2[0] * sepProgress).toFixed(2)}, ${(SEP_LAPTOP2[1] * sepProgress).toFixed(2)})`}
          >
            {!isLeftSettled && (
              <ellipse
                cx={LAPTOP2_SHADOW_X}
                cy={LAPTOP2_SHADOW_Y + 10}
                rx={106}
                ry={50}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={2.8}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: isReplica
                    ? "landing-shadow-ring 950ms ease-out 480ms both"
                    : "landing-shadow-ring 950ms ease-out both",
                }}
              />
            )}

            {arrivedAtLaptop2 && (stage < 6 || clusterPacketsActive) && (
              <ellipse
                key={`arrival-laptop2-ring-${laptop2BurstKey}`}
                cx={LAPTOP2_SHADOW_X}
                cy={LAPTOP2_SHADOW_Y + 10}
                rx={112}
                ry={54}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={3.2}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: "landing-shadow-ring 650ms ease-out both",
                }}
              />
            )}

            <g
              className="laptop2-station animate-server-descend"
              style={isReplica ? { animationDelay: "480ms" } : undefined}
            >
              <Box
                {...L2_BASE}
                r={10}
                top={
                  <>
                    {[
                      [8, 8],
                      [L2_BASE.w - 8, 8],
                      [8, L2_BASE.d - 8],
                      [L2_BASE.w - 8, L2_BASE.d - 8],
                    ].map(([cx, cy]) => (
                      <circle
                        key={`l2b-${cx}-${cy}`}
                        className="ik-fill"
                        cx={cx}
                        cy={cy}
                        r={1.6}
                      />
                    ))}

                    <path
                      className="ik-detail"
                      d={`M 12 91 h ${L2_BASE.w - 24}`}
                    />

                    <g transform="translate(14, 95)">
                      <rect
                        x={0}
                        y={0}
                        width={112}
                        height={40}
                        rx={6}
                        fill={arrivedAtLaptop2 ? "#dbeafe" : "#f6ebd1"}
                        stroke={arrivedAtLaptop2 ? "#2563eb" : "#1e1b18"}
                        strokeWidth={arrivedAtLaptop2 ? 1.8 : 1.3}
                      />
                      <text
                        x={56}
                        y={13}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={8.2}
                        fontWeight={800}
                        fontFamily="'Space Grotesk', sans-serif"
                      >
                        {HOST_4_LAPTOP2.title}
                      </text>
                      <rect
                        x={7}
                        y={18.5}
                        width={98}
                        height={16.5}
                        rx={4}
                        fill={arrivedAtLaptop2 ? "#93c5fd" : "#e7bfd7"}
                        stroke="#1e1b18"
                        strokeWidth={0.9}
                      />
                      <text
                        x={56}
                        y={29.5}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={7.2}
                        fontWeight={700}
                        fontFamily="'DM Mono', monospace"
                      >
                        {`IP = ${HOST_4_LAPTOP2.ip}`}
                      </text>
                    </g>
                  </>
                }
              />

              <Box
                {...L2_DECK}
                r={5}
                top={
                  <>
                    <path
                      className="ik-detail"
                      d={`M4 ${L2_LID.d + 2}h${L2_DECK.w - 8}`}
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
                  <path
                    className="ik-detail"
                    d={`M${L2_DECK.w / 2 - 9} 1.4h18`}
                  />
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
                    <circle
                      cx={54}
                      cy={3.5}
                      r={1.2}
                      fill={arrivedAtLaptop2 ? "#3b82f6" : "#94a3b8"}
                    />
                  </>
                }
              />

              <Box
                {...L2_LID}
                r={2}
                front={
                  <>
                    <defs>
                      <clipPath id={`${clip}-laptop2-screen`}>
                        <rect
                          x={L_SCREEN.x}
                          y={L_SCREEN.y}
                          width={L_SCREEN.w}
                          height={L_SCREEN.h}
                          rx={3}
                        />
                      </clipPath>
                    </defs>
                    <circle
                      className="ik-fill"
                      cx={L2_LID.w / 2}
                      cy={2.5}
                      r={0.9}
                    />
                    <rect
                      className="ik-screen"
                      x={L_SCREEN.x}
                      y={L_SCREEN.y}
                      width={L_SCREEN.w}
                      height={L_SCREEN.h}
                      rx={3}
                    />
                    <g clipPath={`url(#${clip}-laptop2-screen)`}>
                      <rect
                        x={L_SCREEN.x}
                        y={L_SCREEN.y}
                        width={L_SCREEN.w}
                        height={L_SCREEN.h}
                        fill={arrivedAtLaptop2 ? "#0369a1" : "#0284c7"}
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
                        stroke={arrivedAtLaptop2 ? "#38bdf8" : "none"}
                        strokeWidth={arrivedAtLaptop2 ? 1.5 : 0}
                      />
                      <circle
                        cx={L_SCREEN.x + 29}
                        cy={L_SCREEN.y + 8.5}
                        r={1.1}
                        fill="#ef4444"
                      />
                      <circle
                        cx={L_SCREEN.x + 32.5}
                        cy={L_SCREEN.y + 8.5}
                        r={1.1}
                        fill="#f59e0b"
                      />
                      <circle
                        cx={L_SCREEN.x + 36}
                        cy={L_SCREEN.y + 8.5}
                        r={1.1}
                        fill="#10b981"
                      />
                      <rect
                        x={L_SCREEN.x + 28}
                        y={L_SCREEN.y + 12}
                        width={L_SCREEN.w - 35}
                        height={7}
                        rx={1.2}
                        fill={arrivedAtLaptop2 ? "#3b82f6" : "#818cf8"}
                      />
                      {[0, 1, 2].map((row) => (
                        <g key={row} transform={`translate(0, ${row * 5.2})`}>
                          <circle
                            cx={L_SCREEN.x + 31}
                            cy={L_SCREEN.y + 23.5}
                            r={1.4}
                            fill={arrivedAtLaptop2 ? "#3b82f6" : "#ec4899"}
                          />
                          <rect
                            x={L_SCREEN.x + 35}
                            y={L_SCREEN.y + 22.4}
                            width={18}
                            height={2.2}
                            rx={1}
                            fill={arrivedAtLaptop2 ? "#93c5fd" : "#bae6fd"}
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
                        r={1.9}
                        fill={arrivedAtLaptop2 ? "#38bdf8" : "#3b82f6"}
                      />
                      <text
                        x={L_SCREEN.x + L_SCREEN.w / 2 + 3}
                        y={L_SCREEN.y + L_SCREEN.h - 2.2}
                        fill={arrivedAtLaptop2 ? "#7dd3fc" : "#f8fafc"}
                        fontSize={4.3}
                        fontWeight={700}
                        textAnchor="middle"
                        fontFamily="'DM Mono', monospace"
                      >
                        {arrivedAtLaptop2
                          ? `PACKET OK · .142.5`
                          : `IP ${HOST_4_LAPTOP2.ip}`}
                      </text>
                    </g>
                    <path
                      className="ik-detail"
                      d={`M${L2_LID.w / 2 - 12} ${L2_LID.h - 4}h24`}
                    />
                  </>
                }
              />

              <Box {...L2_PLUG} r={0.8} />
              <Box
                {...L2_KEY}
                r={4}
                top={
                  <>
                    <circle
                      className="ik-detail"
                      cx={L2_DISC.x - L2_KEY.x + L2_DISC.w / 2}
                      cy={L2_KEY.d / 2}
                      r={L2_DISC.w / 2 + 2.4}
                    />
                    <circle
                      cx={L2_KEY.w - 6}
                      cy={L2_KEY.d / 2}
                      r={2.8}
                      fill={arrivedAtLaptop2 ? "#3b82f6" : "#94a3b8"}
                    />
                    <path className="ik-detail" d={`M4 5v${L2_KEY.d - 10}`} />
                  </>
                }
                side={
                  <path
                    className="ik-detail"
                    d={`M3 ${L2_KEY.h / 2}h${L2_KEY.d - 6}`}
                  />
                }
              />
              {arrivedAtLaptop2 && (
                <Ripple
                  key={`ripple-arrive-l2-${laptop2BurstKey}`}
                  x={L2_DISC.x}
                  y={L2_DISC.y}
                  z={L2_DISC.z}
                  w={L2_DISC.w}
                  d={L2_DISC.d}
                  r={L2_DISC.w / 2}
                />
              )}
              <Press
                label="Ping Default Gateway from Host-4 Second Laptop"
                onPress={handleRouterPress}
                data-hot={arrivedAtLaptop2}
                className="sk-disc"
              >
                <g>
                  <Box
                    {...L2_DISC}
                    r={L2_DISC.w / 2}
                    top={
                      <>
                        <circle
                          className="ik-detail"
                          cx={L2_DISC.w / 2}
                          cy={L2_DISC.d / 2}
                          r={3.8}
                        />
                        <circle
                          className="ik-detail"
                          cx={L2_DISC.w / 2}
                          cy={L2_DISC.d / 2}
                          r={1.8}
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
            PART 5D: L-ELBOW CONNECTION #5 (Router -> Host-5 Mobile Phone)
           ================================================================= */}
        {stage >= 5 && (phoneConnActive || cablesBreaking) && (
          <g className="lan-connection-phone">
            <path
              className={
                cablesBreaking
                  ? "animate-lan-cable-break"
                  : "animate-lan-cable-draw"
              }
              d={`M ${LPATH_PHONE.p0x} ${LPATH_PHONE.p0y} L ${LPATH_PHONE.p1x} ${LPATH_PHONE.p1y} L ${LPATH_PHONE.endX} ${LPATH_PHONE.endY}`}
              fill="none"
              stroke={cablesBreaking ? "#dc2626" : "var(--ink, #111111)"}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {cablesBreaking ? (
              <circle
                cx={LPATH_PHONE.p0x}
                cy={LPATH_PHONE.p0y}
                r={12}
                fill="none"
                stroke="#ef4444"
                strokeWidth={2}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: "landing-shadow-ring 480ms ease-out both",
                }}
              />
            ) : (
              <>
                <g
                  transform={`translate(${LPATH_PHONE.p2x}, ${LPATH_PHONE.p2y}) rotate(${
                    (Math.atan2(LPATH_PHONE.s2uy, LPATH_PHONE.s2ux) * 180) /
                    Math.PI
                  })`}
                >
                  <path
                    d="M 0 0 L -11 -5.8 L -8.5 0 L -11 5.8 Z"
                    fill="var(--ink, #111111)"
                    stroke="var(--ink, #111111)"
                    strokeWidth={1.2}
                    strokeLinejoin="round"
                  />
                </g>
                {LPATH_PHONE.waypoints.map(([wx, wy], i) => (
                  <circle
                    key={`wp5-${i}`}
                    cx={wx}
                    cy={wy}
                    r={3.4}
                    fill="#3b82f6"
                    opacity={0.55}
                  />
                ))}
                {arrivedAtPhone && (
                  <Signal
                    key={`sig-arrive-phone-${phoneBurstKey}`}
                    points={SIGNAL_TO_PHONE}
                    duration={580}
                  />
                )}
                {arrivedAtPhone && (
                  <g
                    key={`tip-burst-phone-${phoneBurstKey}`}
                    transform={`translate(${LPATH_PHONE.p2x}, ${LPATH_PHONE.p2y})`}
                  >
                    <circle
                      cx={0}
                      cy={0}
                      r={14}
                      fill="rgba(59, 130, 246, 0.25)"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "center",
                        animation: "landing-shadow-ring 600ms ease-out both",
                      }}
                    />
                    <circle cx={0} cy={0} r={6} fill="#60a5fa" opacity={0.8} />
                  </g>
                )}
                <circle
                  cx={phoneBlueX}
                  cy={phoneBlueY}
                  r={10.5}
                  fill="rgba(59, 130, 246, 0.32)"
                />
                <circle
                  cx={phoneBlueX}
                  cy={phoneBlueY}
                  r={5.8}
                  fill="#2563eb"
                  stroke="#ffffff"
                  strokeWidth={1.8}
                />
                <circle
                  cx={phoneBlueX - 1.5}
                  cy={phoneBlueY - 1.5}
                  r={1.5}
                  fill="#ffffff"
                  opacity={0.9}
                />
              </>
            )}
          </g>
        )}

        {/* =================================================================
            PART 5E: HOST - 5 MOBILE PHONE (Pure react-isokit 3D Smartphone at Lower-Right!)
                     With "Host - 5 · IP = 192.168.142.6" engraved on its base!
           ================================================================= */}
        {stage >= 5 && (
          <g
            key="host-5-phone-mount"
            transform={`translate(${(SEP_PHONE[0] * sepProgress).toFixed(2)}, ${(SEP_PHONE[1] * sepProgress).toFixed(2)})`}
          >
            {!isLeftSettled && (
              <ellipse
                cx={PHONE_SHADOW_X}
                cy={PHONE_SHADOW_Y + 10}
                rx={104}
                ry={48}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={2.8}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: isReplica
                    ? "landing-shadow-ring 950ms ease-out 300ms both"
                    : "landing-shadow-ring 950ms ease-out both",
                }}
              />
            )}

            {arrivedAtPhone && (stage < 6 || clusterPacketsActive) && (
              <ellipse
                key={`arrival-phone-ring-${phoneBurstKey}`}
                cx={PHONE_SHADOW_X}
                cy={PHONE_SHADOW_Y + 10}
                rx={112}
                ry={52}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={3.2}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: "landing-shadow-ring 650ms ease-out both",
                }}
              />
            )}

            <g
              className="phone-station animate-server-descend"
              style={isReplica ? { animationDelay: "300ms" } : undefined}
            >
              {/* 1. Smartphone Base Platform with Integrated "Host - 5 · IP = 192.168.142.6" Nameplate */}
              <Box
                {...PH_BASE}
                r={10}
                top={
                  <>
                    {[
                      [8, 8],
                      [PH_BASE.w - 8, 8],
                      [8, PH_BASE.d - 8],
                      [PH_BASE.w - 8, PH_BASE.d - 8],
                    ].map(([cx, cy]) => (
                      <circle
                        key={`phb-${cx}-${cy}`}
                        className="ik-fill"
                        cx={cx}
                        cy={cy}
                        r={1.6}
                      />
                    ))}

                    <path
                      className="ik-detail"
                      d={`M 12 91 h ${PH_BASE.w - 24}`}
                    />

                    {/* Integrated Nameplate on the Smartphone Base — lights up blue when packet arrives! */}
                    <g transform="translate(14, 95)">
                      <rect
                        x={0}
                        y={0}
                        width={96}
                        height={40}
                        rx={6}
                        fill={arrivedAtPhone ? "#dbeafe" : "#f6ebd1"}
                        stroke={arrivedAtPhone ? "#2563eb" : "#1e1b18"}
                        strokeWidth={arrivedAtPhone ? 1.8 : 1.3}
                      />
                      <text
                        x={48}
                        y={13}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={8.2}
                        fontWeight={800}
                        fontFamily="'Space Grotesk', sans-serif"
                      >
                        {HOST_5_PHONE.title}
                      </text>
                      <rect
                        x={6}
                        y={18.5}
                        width={84}
                        height={16.5}
                        rx={4}
                        fill={arrivedAtPhone ? "#93c5fd" : "#e7bfd7"}
                        stroke="#1e1b18"
                        strokeWidth={0.9}
                      />
                      <text
                        x={48}
                        y={29.5}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={7.1}
                        fontWeight={700}
                        fontFamily="'DM Mono', monospace"
                      >
                        {`IP = ${HOST_5_PHONE.ip}`}
                      </text>
                    </g>
                  </>
                }
              />

              {/* 2. Wireless Charging Dock Pad under Smartphone */}
              <Box
                {...PH_DOCK}
                r={8}
                top={
                  <rect
                    className="ik-detail"
                    x={5}
                    y={5}
                    width={PH_DOCK.w - 10}
                    height={PH_DOCK.d - 10}
                    rx={5}
                  />
                }
              />

              {/* 3. Sleek 3D Isometric Smartphone Body with Dark Glass Display, Speaker, Home Button & Live LAN UI! */}
              <Box
                {...PH_BODY}
                r={9}
                className="router-silver-top"
                top={
                  <>
                    {/* Outer Silver Bezel Trim */}
                    <rect
                      x={2}
                      y={2}
                      width={PH_BODY.w - 4}
                      height={PH_BODY.d - 4}
                      rx={7}
                      fill="#ffffff"
                      stroke="#52525b"
                      strokeWidth={1}
                    />

                    {/* Earpiece Speaker Slot & Front Camera on Left Bezel */}
                    <rect
                      x={7}
                      y={PH_BODY.d / 2 - 6}
                      width={2.2}
                      height={12}
                      rx={1.1}
                      fill="#27272a"
                    />
                    <circle
                      cx={8.1}
                      cy={PH_BODY.d / 2 - 10}
                      r={1.3}
                      fill="#18181b"
                    />

                    {/* Circular Home / Touch-ID Button on Right Bezel (matching reference image!) */}
                    <circle
                      cx={PH_BODY.w - 9}
                      cy={PH_BODY.d / 2}
                      r={4.2}
                      fill="#f4f4f5"
                      stroke="#52525b"
                      strokeWidth={1.1}
                    />

                    {/* Smartphone OLED Screen (x = 14..84, y = 6..54) */}
                    <rect
                      x={14}
                      y={6}
                      width={69}
                      height={48}
                      rx={3.5}
                      fill={arrivedAtPhone ? "#0c4a6e" : "#111827"}
                      stroke="#1e293b"
                      strokeWidth={1}
                    />

                    {/* Top Status Bar inside Phone Screen (Wi-Fi icon + 5G/LAN + Battery) */}
                    <circle
                      cx={20}
                      cy={12}
                      r={2}
                      fill={arrivedAtPhone ? "#38bdf8" : "#10b981"}
                    />
                    <text
                      x={25}
                      y={13.5}
                      fill="#e2e8f0"
                      fontSize={4.2}
                      fontWeight={700}
                      fontFamily="'DM Mono', monospace"
                    >
                      Wi-Fi /24
                    </text>
                    <rect
                      x={71}
                      y={10}
                      width={8}
                      height={4}
                      rx={1}
                      fill="#34d399"
                    />

                    {/* Notification Banner Card inside Smartphone Screen */}
                    <rect
                      x={18}
                      y={18}
                      width={61}
                      height={20}
                      rx={3}
                      fill={arrivedAtPhone ? "#1d4ed8" : "#1e293b"}
                      stroke={arrivedAtPhone ? "#60a5fa" : "#334155"}
                      strokeWidth={1}
                    />
                    <text
                      x={48.5}
                      y={26}
                      textAnchor="middle"
                      fill="#93c5fd"
                      fontSize={4.5}
                      fontWeight={700}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      {arrivedAtPhone ? "● PACKET RECEIVED" : "MOBILE HOST - 5"}
                    </text>
                    <text
                      x={48.5}
                      y={34}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize={5.4}
                      fontWeight={700}
                      fontFamily="'DM Mono', monospace"
                    >
                      {HOST_5_PHONE.ip}
                    </text>

                    {/* Bottom App Dock Icons inside Phone Screen */}
                    {[0, 1, 2, 3].map((ic) => (
                      <rect
                        key={`app-${ic}`}
                        x={21 + ic * 15}
                        y={42}
                        width={10}
                        height={8}
                        rx={2}
                        fill={
                          ic === 0
                            ? "#38bdf8"
                            : ic === 1
                              ? "#34d399"
                              : ic === 2
                                ? "#a78bfa"
                                : "#f472b6"
                        }
                      />
                    ))}
                  </>
                }
                front={
                  <>
                    {/* Side Volume & Power Buttons */}
                    <rect
                      x={22}
                      y={2.5}
                      width={10}
                      height={2}
                      rx={1}
                      fill="#3f3f46"
                    />
                    <rect
                      x={35}
                      y={2.5}
                      width={10}
                      height={2}
                      rx={1}
                      fill="#3f3f46"
                    />
                  </>
                }
                side={
                  <rect
                    x={PH_BODY.d / 2 - 5}
                    y={2.5}
                    width={10}
                    height={2.2}
                    rx={1}
                    fill="#18181b"
                  />
                }
              />

              {/* 4. Interactive Switch Key on the Right Side of the Phone Base */}
              {arrivedAtPhone && (
                <Ripple
                  key={`ripple-phone-${phoneBurstKey}`}
                  {...PH_KEY}
                  r={5}
                />
              )}
              <Press
                label="Ping Mobile Phone Host-5"
                onPress={handlePhonePress}
                data-hot={arrivedAtPhone}
              >
                <g>
                  <Box
                    {...PH_KEY}
                    r={5}
                    top={
                      <>
                        <text
                          className="ik-label fw-key"
                          x={5}
                          y={14.5}
                          style={{ fontSize: "6.2px" }}
                        >
                          {arrivedAtPhone ? "RX OK" : "MOB .6"}
                        </text>
                        <circle
                          cx={PH_KEY.w - 7}
                          cy={PH_KEY.d / 2}
                          r={2.8}
                          fill={arrivedAtPhone ? "#3b82f6" : "#10b981"}
                          stroke="#1e1b18"
                          strokeWidth={1}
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
            PART 6: L-ELBOW CONNECTION #2 (Router -> Host-2 Network Printer)
           ================================================================= */}
        {stage >= 2 && (printerConnActive || cablesBreaking) && (
          <g className="lan-connection-printer">
            <path
              className={
                cablesBreaking
                  ? "animate-lan-cable-break"
                  : "animate-lan-cable-draw"
              }
              d={`M ${LPATH_PRINTER.p0x} ${LPATH_PRINTER.p0y} L ${LPATH_PRINTER.p1x} ${LPATH_PRINTER.p1y} L ${LPATH_PRINTER.endX} ${LPATH_PRINTER.endY}`}
              fill="none"
              stroke={cablesBreaking ? "#dc2626" : "var(--ink, #111111)"}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {cablesBreaking ? (
              <circle
                cx={LPATH_PRINTER.p0x}
                cy={LPATH_PRINTER.p0y}
                r={12}
                fill="none"
                stroke="#ef4444"
                strokeWidth={2}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: "landing-shadow-ring 480ms ease-out both",
                }}
              />
            ) : (
              <>
                <g
                  transform={`translate(${LPATH_PRINTER.p2x}, ${LPATH_PRINTER.p2y}) rotate(${
                    (Math.atan2(LPATH_PRINTER.s2uy, LPATH_PRINTER.s2ux) * 180) /
                    Math.PI
                  })`}
                >
                  <path
                    d="M 0 0 L -11 -5.8 L -8.5 0 L -11 5.8 Z"
                    fill="var(--ink, #111111)"
                    stroke="var(--ink, #111111)"
                    strokeWidth={1.2}
                    strokeLinejoin="round"
                  />
                </g>
                {LPATH_PRINTER.waypoints.map(([wx, wy], i) => (
                  <circle
                    key={`wp2-${i}`}
                    cx={wx}
                    cy={wy}
                    r={3.4}
                    fill="#3b82f6"
                    opacity={0.55}
                  />
                ))}
                {arrivedAtPrinter && (
                  <Signal
                    key={`sig-arrive-printer-${printerBurstKey}`}
                    points={SIGNAL_TO_PRINTER}
                    duration={580}
                  />
                )}
                {arrivedAtPrinter && (
                  <g
                    key={`tip-burst-printer-${printerBurstKey}`}
                    transform={`translate(${LPATH_PRINTER.p2x}, ${LPATH_PRINTER.p2y})`}
                  >
                    <circle
                      cx={0}
                      cy={0}
                      r={14}
                      fill="rgba(59, 130, 246, 0.25)"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "center",
                        animation: "landing-shadow-ring 600ms ease-out both",
                      }}
                    />
                    <circle cx={0} cy={0} r={6} fill="#60a5fa" opacity={0.8} />
                  </g>
                )}
                <circle
                  cx={printerBlueX}
                  cy={printerBlueY}
                  r={10.5}
                  fill="rgba(59, 130, 246, 0.32)"
                />
                <circle
                  cx={printerBlueX}
                  cy={printerBlueY}
                  r={5.8}
                  fill="#2563eb"
                  stroke="#ffffff"
                  strokeWidth={1.8}
                />
                <circle
                  cx={printerBlueX - 1.5}
                  cy={printerBlueY - 1.5}
                  r={1.5}
                  fill="#ffffff"
                  opacity={0.9}
                />
              </>
            )}
          </g>
        )}

        {/* =================================================================
            PART 7: HOST - 2 NETWORK PRINTER (Exact CheckoutTill below Router!)
           ================================================================= */}
        {stage >= 2 && (
          <g
            key="host-2-printer-mount"
            transform={`translate(${(SEP_PRINTER[0] * sepProgress).toFixed(2)}, ${(SEP_PRINTER[1] * sepProgress).toFixed(2)})`}
          >
            {!isLeftSettled && (
              <ellipse
                cx={PRINTER_SHADOW_X}
                cy={PRINTER_SHADOW_Y + 12}
                rx={108}
                ry={52}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={2.8}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: isReplica
                    ? "landing-shadow-ring 950ms ease-out 390ms both"
                    : "landing-shadow-ring 950ms ease-out both",
                }}
              />
            )}

            {arrivedAtPrinter && (stage < 6 || clusterPacketsActive) && (
              <ellipse
                key={`arrival-printer-ring-${printerBurstKey}`}
                cx={PRINTER_SHADOW_X}
                cy={PRINTER_SHADOW_Y + 12}
                rx={116}
                ry={56}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={3.2}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: "landing-shadow-ring 650ms ease-out both",
                }}
              />
            )}

            <g
              className="printer-station animate-server-descend"
              style={isReplica ? { animationDelay: "390ms" } : undefined}
            >
              <Box
                {...P_BASE}
                r={12}
                top={
                  <>
                    {[
                      [8, 8],
                      [P_BASE.w - 8, 8],
                      [8, P_BASE.d - 8],
                      [P_BASE.w - 8, P_BASE.d - 8],
                    ].map(([cx, cy]) => (
                      <circle
                        key={`pb-${cx}-${cy}`}
                        className="ik-fill"
                        cx={cx}
                        cy={cy}
                        r={1.6}
                      />
                    ))}

                    <path
                      className="ik-detail"
                      d={`M 12 112 h ${P_BASE.w - 24}`}
                    />

                    <g transform="translate(14, 117)">
                      <rect
                        x={0}
                        y={0}
                        width={116}
                        height={41}
                        rx={6}
                        fill={arrivedAtPrinter ? "#dbeafe" : "#f6ebd1"}
                        stroke={arrivedAtPrinter ? "#2563eb" : "#1e1b18"}
                        strokeWidth={arrivedAtPrinter ? 1.8 : 1.3}
                      />
                      <text
                        x={58}
                        y={13.5}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={8.2}
                        fontWeight={800}
                        fontFamily="'Space Grotesk', sans-serif"
                      >
                        {HOST_2_PRINTER.title}
                      </text>
                      <rect
                        x={7}
                        y={19}
                        width={102}
                        height={16.5}
                        rx={4}
                        fill={arrivedAtPrinter ? "#93c5fd" : "#e7bfd7"}
                        stroke="#1e1b18"
                        strokeWidth={0.9}
                      />
                      <text
                        x={58}
                        y={30}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={7.2}
                        fontWeight={700}
                        fontFamily="'DM Mono', monospace"
                      >
                        {`IP = ${HOST_2_PRINTER.ip}`}
                      </text>
                    </g>
                  </>
                }
              />

              <Box
                {...P_DRAWER}
                r={6}
                front={
                  <>
                    <path
                      className="ik-detail"
                      d={`M5 3.5h${P_DRAWER.w - 10}`}
                    />
                    <rect
                      className="ik-well"
                      x={34}
                      y={8}
                      width={28}
                      height={5}
                      rx={2.5}
                    />
                    <circle className="ik-well" cx={84} cy={11} r={2.4} />
                    <path className="ik-detail" d="M84 9.6v2.8" />
                  </>
                }
                side={Array.from({ length: 5 }, (_, k) => (
                  <path
                    key={k}
                    className="ik-detail"
                    d={`M${44 + k * 3.4} 5v10`}
                  />
                ))}
              />
              <Box {...P_NECK} r={3} />
              <Box
                {...P_DISPLAY}
                r={4}
                top={
                  <path
                    className="ik-detail"
                    d={`M8 ${P_DISPLAY.d / 2}h${P_DISPLAY.w - 16}`}
                  />
                }
                front={
                  <>
                    <rect
                      className="ik-screen"
                      x={5}
                      y={5}
                      width={P_DISPLAY.w - 10}
                      height={22}
                      rx={3}
                    />
                    <Glow>
                      <text
                        className="ik-screen-text ik-dim"
                        x={9}
                        y={12.4}
                        fontSize={5.2}
                      >
                        {arrivedAtPrinter
                          ? `JOB #${currentJob.id} · PRINTING`
                          : `LAN PRINTER · .3`}
                      </text>
                      <text
                        className="ik-screen-text"
                        x={9}
                        y={23}
                        fontSize={7.8}
                        fontWeight={700}
                      >
                        {arrivedAtPrinter ? currentJob.total : HOST_2_PRINTER.ip}
                      </text>
                    </Glow>
                    <circle
                      cx={P_DISPLAY.w - 8}
                      cy={29.5}
                      r={1.3}
                      fill={arrivedAtPrinter ? "#3b82f6" : "#10b981"}
                    />
                  </>
                }
              />
              <Box
                {...P_KEYBED}
                r={5}
                top={
                  <path
                    className="ik-detail"
                    d={`M6 ${P_KEYBED.d - 4}h${P_KEYBED.w - 12}`}
                  />
                }
              />
              {P_KEYS.map((key) => (
                <Box
                  key={key.label}
                  {...key}
                  r={2}
                  top={
                    <text className="ik-label ct-key" x={3.6} y={6.4}>
                      {key.label}
                    </text>
                  }
                />
              ))}

              <Press
                label="Print LAN test receipt"
                material="plastic"
                onPress={handlePrinterPress}
                data-hot={arrivedAtPrinter}
              >
                <g>
                  <Box
                    {...P_TOTAL}
                    r={4}
                    top={
                      <>
                        <path
                          className="ik-detail ik-thick ct-equals"
                          d="M8.5 9h6M8.5 12.5h6"
                        />
                        <text className="ik-label ct-total" x={2.6} y={25}>
                          PRINT
                        </text>
                      </>
                    }
                  />
                </g>
              </Press>

              <Box {...P_JACK} r={1} />
              <path className="ik-line" d={path(P_CABLE)} />

              <Box
                {...P_PRINTER}
                r={6}
                top={
                  <>
                    <rect
                      className="ik-well"
                      x={P_SLOT.x}
                      y={P_SLOT.y}
                      width={P_SLOT.w}
                      height={P_SLOT.d}
                      rx={1.2}
                    />
                    <path
                      className="ik-detail"
                      d={`M${P_SLOT.x - 1} ${P_SLOT.y + 5}${"l1 1.1l1 -1.1".repeat(17)}`}
                    />
                  </>
                }
                front={
                  <>
                    <circle
                      cx={7}
                      cy={7}
                      r={2.2}
                      fill={arrivedAtPrinter ? "#3b82f6" : "#10b981"}
                    />
                    <rect
                      className="ik-well"
                      x={13}
                      y={4.5}
                      width={11}
                      height={5}
                      rx={2.5}
                    />
                    <text className="ik-label ct-tag" x={13.4} y={16.5}>
                      FEED
                    </text>
                    {Array.from({ length: 5 }, (_, k) => (
                      <path
                        key={k}
                        className="ik-detail"
                        d={`M${31 + k * 3} 5v12`}
                      />
                    ))}
                  </>
                }
                side={
                  <>
                    {Array.from({ length: 6 }, (_, k) => (
                      <path
                        key={k}
                        className="ik-detail"
                        d={`M${10 + k * 3.4} 6v10`}
                      />
                    ))}
                    <PaperRoll
                      jobStep={printJobStep}
                      feeding={arrivedAtPrinter}
                    />
                  </>
                }
              />
              <Box
                {...P_LID}
                r={8}
                top={
                  <path
                    className="ik-detail"
                    d={`M6 ${P_LID.d - 6}h${P_LID.w - 12}`}
                  />
                }
              />

              <g transform={front(P_PAPER.x, P_PAPER.y, P_PAPER.z)}>
                <defs>
                  <clipPath id={`${clip}-p-slot`}>
                    <rect
                      x={-4}
                      y={-120}
                      width={P_PAPER.w + 8}
                      height={120}
                    />
                  </clipPath>
                  <clipPath id={`${clip}-p-paper`}>
                    <rect
                      x={0.5}
                      y={-120}
                      width={P_PAPER.w - 1}
                      height={120}
                    />
                  </clipPath>
                </defs>
                <g clipPath={`url(#${clip}-p-slot)`}>
                  <path className="ik-face" d={tornTop(3, P_PAPER.w)} />
                  {arrivedAtPrinter ? (
                    <>
                      <g
                        key={`gone-${printJobStep}`}
                        className="ct-receipt"
                        data-state="gone"
                      >
                        <g
                          className="ct-feed"
                          style={
                            {
                              "--rh": `${heightOfJob(prevJob)}px`,
                            } as CSSProperties
                          }
                        >
                          <ReceiptSheet
                            job={prevJob}
                            clip={`${clip}-p-paper`}
                          />
                        </g>
                      </g>
                      <g
                        key={`out-${printJobStep}`}
                        className="ct-receipt"
                        data-state="out"
                      >
                        <g
                          className="ct-feed"
                          style={
                            {
                              "--rh": `${heightOfJob(currentJob)}px`,
                            } as CSSProperties
                          }
                        >
                          <ReceiptSheet
                            job={currentJob}
                            clip={`${clip}-p-paper`}
                          />
                        </g>
                      </g>
                    </>
                  ) : (
                    <g>
                      <ReceiptSheet
                        job={currentJob}
                        clip={`${clip}-p-paper`}
                      />
                    </g>
                  )}
                </g>
              </g>
            </g>
          </g>
        )}

        {/* =================================================================
            PART 8: STAGE 6 — 6 RADIAL SWITCH CONNECTIONS + CENTRAL 8-PORT SWITCH!
                    1) Progressive outward growth of all 6 radial black cables
                       (switchCableGrowT 0 -> 1) with glowing blue port endpoints,
                       black arrowheads, and one-way moving blue packet dots!
                    2) Pre-landing target shadow + 3D 8-Port Gigabit Network Switch
                       descending smoothly from above with dual impact rings!
           ================================================================= */}
        {stage >= 6 && switchLinksActive && (!isReplica || lan2CableGrowT > 0.005) && (
          <g className="lan-switch-radial-connections">
            {ALL_SWITCH_LINKS.map((link, idx) => {
              const growT = isReplica ? lan2CableGrowT : switchCableGrowT;
              const curEndX = link.x0 + (link.endX - link.x0) * growT;
              const curEndY = link.y0 + (link.endY - link.y0) * growT;
              const curTipX = link.x0 + (link.x1 - link.x0) * growT;
              const curTipY = link.y0 + (link.y1 - link.y0) * growT;
              const [dotX, dotY] = link.pointAt(switchDotT);
              const dotOpacity = Math.min(1, switchDotT * 6.5);
              const angleDeg =
                (Math.atan2(link.uy, link.ux) * 180) / Math.PI;
              return (
                <g key={`sw-radial-link-${idx}`}>
                  {/* Solid Cable Line smoothly extending from Switch to Device */}
                  <line
                    x1={link.x0}
                    y1={link.y0}
                    x2={curEndX}
                    y2={curEndY}
                    stroke="var(--ink, #111111)"
                    strokeWidth={3.4}
                    strokeLinecap="round"
                  />

                  {/* Glowing Blue Port Node at the Switch End */}
                  <circle
                    cx={link.startPort[0]}
                    cy={link.startPort[1]}
                    r={7.5}
                    fill="rgba(59, 130, 246, 0.28)"
                  />
                  <circle
                    cx={link.startPort[0]}
                    cy={link.startPort[1]}
                    r={4.2}
                    fill="#3b82f6"
                    stroke="#ffffff"
                    strokeWidth={1.3}
                  />

                  {/* Glowing Blue Port Node at the Device Base End (appears as cable locks into device) */}
                  {growT > 0.88 && (
                    <g opacity={Math.min(1, (growT - 0.88) / 0.12)}>
                      <circle
                        cx={link.endPort[0]}
                        cy={link.endPort[1]}
                        r={7.5}
                        fill="rgba(59, 130, 246, 0.28)"
                      />
                      <circle
                        cx={link.endPort[0]}
                        cy={link.endPort[1]}
                        r={4.2}
                        fill="#3b82f6"
                        stroke="#ffffff"
                        strokeWidth={1.3}
                      />
                    </g>
                  )}

                  {/* Solid Black Arrowhead riding the growing tip into the Device Base */}
                  {growT > 0.08 && (
                    <g
                      transform={`translate(${curTipX}, ${curTipY}) rotate(${angleDeg})`}
                      opacity={Math.min(1, growT * 3)}
                    >
                      <path
                        d="M 0 0 L -11 -5.8 L -8.5 0 L -11 5.8 Z"
                        fill="var(--ink, #111111)"
                        stroke="var(--ink, #111111)"
                        strokeWidth={1.2}
                        strokeLinejoin="round"
                      />
                    </g>
                  )}

                  {/* Arrival Impact Burst Ring at each Device when the Blue Packet Dot arrives! */}
                  {switchArrived && clusterPacketsActive && (
                    <g
                      key={`sw-tip-burst-${idx}-${switchBurstKey}`}
                      transform={`translate(${link.x1}, ${link.y1})`}
                    >
                      <circle
                        cx={0}
                        cy={0}
                        r={15}
                        fill="rgba(59, 130, 246, 0.25)"
                        stroke="#3b82f6"
                        strokeWidth={2.2}
                        style={{
                          transformBox: "fill-box",
                          transformOrigin: "center",
                          animation: "landing-shadow-ring 600ms ease-out both",
                        }}
                      />
                      <circle cx={0} cy={0} r={6} fill="#60a5fa" opacity={0.85} />
                    </g>
                  )}

                  {/* Animated One-Way Blue Packet Dot traveling from Central Switch to Device! */}
                  {clusterPacketsActive && (
                    <g opacity={dotOpacity}>
                      <circle
                        cx={dotX}
                        cy={dotY}
                        r={10.5}
                        fill="rgba(59, 130, 246, 0.32)"
                      />
                      <circle
                        cx={dotX}
                        cy={dotY}
                        r={5.8}
                        fill="#2563eb"
                        stroke="#ffffff"
                        strokeWidth={1.8}
                      />
                      <circle
                        cx={dotX - 1.5}
                        cy={dotY - 1.5}
                        r={1.5}
                        fill="#ffffff"
                        opacity={0.9}
                      />
                    </g>
                  )}
                </g>
              );
            })}

            {/* Stage 9 (Step 10): Emerald Local Switch Path (Laptop .2 -> Central Switch -> Printer .3) */}
            {stage === 9 && !isReplica && (
              <g className="lan-local-print-overlay" pointerEvents="none">
                <path
                  d={LOCAL_PRINT_PATH}
                  fill="none"
                  stroke="#10b981"
                  strokeOpacity={wanOnline ? 0.32 : 0.56}
                  strokeWidth={wanOnline ? 7 : 9}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={LOCAL_PRINT_PATH}
                  fill="none"
                  stroke="#059669"
                  strokeWidth={2.6}
                  strokeDasharray="7 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <g>
                  <circle r={11.5} fill="rgba(16, 185, 129, 0.34)" />
                  <circle
                    r={6.2}
                    fill="#10b981"
                    stroke="#ffffff"
                    strokeWidth={1.8}
                  />
                  <animateMotion
                    dur="2.2s"
                    repeatCount="indefinite"
                    path={LOCAL_PRINT_PATH}
                  />
                </g>
                {localProbe.active && (
                  <g key={`local-probe-burst-${localProbe.seq}`}>
                    <circle r={16} fill="rgba(16, 185, 129, 0.36)" />
                    <circle
                      r={8.4}
                      fill="#10b981"
                      stroke="#ffffff"
                      strokeWidth={2.2}
                    />
                    <animateMotion
                      dur="0.88s"
                      repeatCount="1"
                      fill="freeze"
                      path={LOCAL_PRINT_PATH}
                    />
                  </g>
                )}
              </g>
            )}
          </g>
        )}

        {/* Pre-Landing Target Shadow on the Center Floor before the Switch touches down */}
        {stage >= 6 && switchShadowVisible && (
          <ellipse
            cx={SWITCH_SHADOW_X}
            cy={SWITCH_SHADOW_Y + 8}
            rx={92}
            ry={44}
            fill="rgba(30, 41, 59, 0.14)"
            stroke="rgba(59, 130, 246, 0.35)"
            strokeWidth={1.5}
            strokeDasharray="6 4"
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
              animation: isLeftSettled
                ? "none"
                : isReplica
                  ? "switch-pre-shadow 520ms cubic-bezier(0.22, 1, 0.36, 1) 580ms both"
                  : "switch-pre-shadow 520ms cubic-bezier(0.22, 1, 0.36, 1) both",
              opacity: isLeftSettled ? 0.35 : undefined,
            }}
          />
        )}

        {stage >= 6 && switchDropped && (
          <g key="central-network-switch-mount">
            {/* Dual Concentric Floor Impact Shockwave Rings when the Switch lands from above! */}
            {!isLeftSettled && (
              <>
                <ellipse
                  cx={SWITCH_SHADOW_X}
                  cy={SWITCH_SHADOW_Y + 8}
                  rx={108}
                  ry={52}
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth={3.2}
                  style={{
                    transformBox: "fill-box",
                    transformOrigin: "center",
                    animation: isReplica
                      ? "landing-shadow-ring 1050ms ease-out 1240ms both"
                      : "landing-shadow-ring 1050ms ease-out 560ms both",
                  }}
                />
                <ellipse
                  cx={SWITCH_SHADOW_X}
                  cy={SWITCH_SHADOW_Y + 8}
                  rx={86}
                  ry={40}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth={2.4}
                  style={{
                    transformBox: "fill-box",
                    transformOrigin: "center",
                    animation: isReplica
                      ? "landing-shadow-ring 900ms ease-out 1360ms both"
                      : "landing-shadow-ring 900ms ease-out 680ms both",
                  }}
                />
              </>
            )}

            {/* Broadcast Pulse Ring under the Central Switch when packets arrive */}
            {switchArrived && clusterPacketsActive && (
              <ellipse
                key={`switch-broadcast-ring-${switchBurstKey}`}
                cx={SWITCH_SHADOW_X}
                cy={SWITCH_SHADOW_Y + 8}
                rx={116}
                ry={55}
                fill="none"
                stroke="#38bdf8"
                strokeWidth={3}
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  animation: "landing-shadow-ring 650ms ease-out both",
                }}
              />
            )}

            <g
              className="central-switch-station animate-switch-descend"
              style={isReplica ? { animationDelay: "700ms" } : undefined}
            >
              {/* 1. Switch Base Platform */}
              <Box
                {...SW_BASE}
                r={10}
                top={
                  <>
                    {[
                      [8, 8],
                      [SW_BASE.w - 8, 8],
                      [8, SW_BASE.d - 8],
                      [SW_BASE.w - 8, SW_BASE.d - 8],
                    ].map(([cx, cy]) => (
                      <circle
                        key={`swb-${cx}-${cy}`}
                        className="ik-fill"
                        cx={cx}
                        cy={cy}
                        r={1.6}
                      />
                    ))}
                  </>
                }
              />

              {/* 2. Dark Charcoal 8-Port Gigabit Switch Chassis (matching reference image!) */}
              <Box
                {...SW_BODY}
                r={8}
                className="router-dark-chassis"
                front={
                  <>
                    {/* Recessed Dark RJ45 Port Bay Bezel */}
                    <rect
                      x={10}
                      y={4.5}
                      width={SW_BODY.w - 20}
                      height={16}
                      rx={2.5}
                      fill="#090d16"
                      stroke="#475569"
                      strokeWidth={1}
                    />

                    {/* Power LED on far left of Switch front panel */}
                    <circle
                      cx={5.5}
                      cy={10}
                      r={1.6}
                      fill="#10b981"
                    />
                    <circle
                      cx={5.5}
                      cy={15}
                      r={1.4}
                      fill={switchArrived ? "#38bdf8" : "#22c55e"}
                    />

                    {/* 8 Illuminated RJ45 Ethernet Ports with Green/Amber Link LEDs & Gold Pins */}
                    {SW_PORTS.map((port) => {
                      const isConnectedPort = port.k < 6;
                      return (
                        <g key={`sw-rj45-${port.k}`}>
                          {/* Port Status LED above RJ45 jack */}
                          <circle
                            cx={port.x + 2.2}
                            cy={6.6}
                            r={1}
                            fill={
                              isConnectedPort
                                ? switchArrived
                                  ? "#38bdf8"
                                  : "#22c55e"
                                : "#64748b"
                            }
                          />
                          <circle
                            cx={port.x + port.w - 2.2}
                            cy={6.6}
                            r={1}
                            fill={isConnectedPort ? "#facc15" : "#475569"}
                          />

                          {/* RJ45 Socket Well */}
                          <rect
                            x={port.x}
                            y={port.y}
                            width={port.w}
                            height={port.h}
                            rx={1.2}
                            fill="#1e293b"
                            stroke={
                              isConnectedPort
                                ? switchArrived
                                  ? "#60a5fa"
                                  : "#4ade80"
                                : "#475569"
                            }
                            strokeWidth={0.85}
                          />

                          {/* Gold Contact Pins inside RJ45 Jack */}
                          <line
                            x1={port.x + 2.5}
                            y1={port.y + 2}
                            x2={port.x + 2.5}
                            y2={port.y + 5}
                            stroke="#fbbf24"
                            strokeWidth={0.7}
                          />
                          <line
                            x1={port.x + 5.2}
                            y1={port.y + 2}
                            x2={port.x + 5.2}
                            y2={port.y + 5}
                            stroke="#fbbf24"
                            strokeWidth={0.7}
                          />
                          <line
                            x1={port.x + 8}
                            y1={port.y + 2}
                            x2={port.x + 8}
                            y2={port.y + 5}
                            stroke="#fbbf24"
                            strokeWidth={0.7}
                          />
                        </g>
                      );
                    })}
                  </>
                }
                side={
                  <>
                    {/* Side Cooling Ventilation Louvers (matching reference image!) */}
                    {Array.from({ length: 8 }, (_, k) => (
                      <line
                        key={`sw-vent-${k}`}
                        x1={14 + k * 7.5}
                        y1={7}
                        x2={14 + k * 7.5}
                        y2={18}
                        stroke="#475569"
                        strokeWidth={1.3}
                        strokeLinecap="round"
                      />
                    ))}
                  </>
                }
              />

              {/* 3. Switch Top Cap with 6-Way Outward White Switching Arrows & "Switch" Plaque! */}
              <Box
                {...SW_TOP_CAP}
                r={7}
                className="router-dark-chassis"
                top={
                  <>
                    <rect
                      x={4}
                      y={4}
                      width={SW_TOP_CAP.w - 8}
                      height={SW_TOP_CAP.d - 8}
                      rx={5}
                      fill="none"
                      stroke="#475569"
                      strokeWidth={0.9}
                    />

                    {/* 6-Way White Switching Star Arrows Emblem in Center-Back of Switch Top */}
                    <g
                      transform={`translate(${SW_TOP_CAP.w / 2}, ${SW_TOP_CAP.d / 2 - 11})`}
                    >
                      {[0, 60, 120, 180, 240, 300].map((deg) => (
                        <g key={`sw-arrow-${deg}`} transform={`rotate(${deg})`}>
                          <line
                            x1={0}
                            y1={0}
                            x2={17}
                            y2={0}
                            stroke="#f8fafc"
                            strokeWidth={2.1}
                            strokeLinecap="round"
                          />
                          <path
                            d="M 13 -3.6 L 18.5 0 L 13 3.6"
                            fill="none"
                            stroke="#f8fafc"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </g>
                      ))}
                      <circle cx={0} cy={0} r={3.2} fill="#38bdf8" />
                    </g>

                    {/* White "Switch" Nameplate Pill near Front Edge of Switch Top (matching reference image!) */}
                    <g
                      transform={`translate(${SW_TOP_CAP.w / 2 - 36}, ${SW_TOP_CAP.d - 26})`}
                    >
                      <rect
                        x={0}
                        y={0}
                        width={72}
                        height={19}
                        rx={6}
                        fill={switchArrived ? "#dbeafe" : "#f8fafc"}
                        stroke={switchArrived ? "#2563eb" : "#1e1b18"}
                        strokeWidth={1.4}
                      />
                      <text
                        x={36}
                        y={13}
                        textAnchor="middle"
                        fill="#1e1b18"
                        fontSize={9.2}
                        fontWeight={800}
                        fontFamily="'Space Grotesk', sans-serif"
                        letterSpacing="0.02em"
                      >
                        {LAN_SWITCH_INFO.title}
                      </text>
                    </g>
                  </>
                }
              />
            </g>
          </g>
        )}

      </g>
    );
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
      viewBox={camera.viewBox}
      style={printerTiming}
      className="fig-dns-scene fig-security-key fig-firewall-rack fig-checkout-till"
      label={`Chapter 2 LAN & WAN topology: Default Gateway Router (${GATEWAY_INFO.ip}) connected to local hosts and across WAN.`}
    >
      <IsoGridBackground viewBox={camera.viewBox} />
      <g ref={demo.ref}>
        {/* Primary (Left) 3D Star LAN */}
        {stage < 10 && renderLanCluster(baseClip, false)}

        {/* =================================================================
            PART 8B: STAGE 8 & 9 (Steps 9–10) — SECOND COMPLETE LAN + CENTRAL WAN CLOUD!
            Connects Left LAN <-> WAN (Wide Area Network) <-> Right LAN!
           ================================================================= */}
        {(stage === 8 || stage === 9) && (() => {
          const wanEffectiveOnline = stage === 9 ? wanOnline : true;
          return (
          <g key="stage-8-9-wan-multi-lan">
            {/* 1. Twin 3D Star LAN on the Right — real React DOM! */}
            <g
              transform={`translate(${RIGHT_LAN_DX}, ${RIGHT_LAN_DY})`}
              style={{
                opacity: stage === 9 && !wanEffectiveOnline ? 0.52 : 1,
                transition: "opacity 320ms ease",
              }}
            >
              {renderLanCluster(`${baseClip}-r2`, true)}
            </g>

            {/* 2. Dotted Rounded-Elbow WAN Backbone Links (Left LAN <-> WAN Cloud <-> Right LAN) */}
            {wanBridgeGrowT > 0.005 && (
              <g className="wan-backbone-links">
                <defs>
                  <mask
                    id={`${baseClip}-wan-left-mask`}
                    maskUnits="userSpaceOnUse"
                    x="-100"
                    y="0"
                    width="2400"
                    height="900"
                  >
                    <path
                      d={WAN_LEFT_LINK_PATH}
                      pathLength={1000}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={18}
                      strokeLinecap="round"
                      strokeDasharray={1000}
                      strokeDashoffset={
                        1000 * (1 - Math.min(1, wanBridgeGrowT * 1.85))
                      }
                    />
                  </mask>
                  <mask
                    id={`${baseClip}-wan-right-mask`}
                    maskUnits="userSpaceOnUse"
                    x="-100"
                    y="0"
                    width="2400"
                    height="900"
                  >
                    <path
                      d={WAN_RIGHT_LINK_PATH}
                      pathLength={1000}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={18}
                      strokeLinecap="round"
                      strokeDasharray={1000}
                      strokeDashoffset={
                        1000 *
                        (1 -
                          Math.max(
                            0,
                            Math.min(1, (wanBridgeGrowT - 0.42) / 0.58),
                          ))
                      }
                    />
                  </mask>
                </defs>

                <path
                  d={WAN_LEFT_LINK_PATH}
                  fill="none"
                  stroke={wanEffectiveOnline ? "var(--ink, #1e1b18)" : "#ef4444"}
                  strokeWidth={wanEffectiveOnline ? 3.2 : 3.8}
                  strokeDasharray={wanEffectiveOnline ? "6 6" : "10 10"}
                  strokeLinecap="round"
                  mask={`url(#${baseClip}-wan-left-mask)`}
                  className={wanEffectiveOnline ? "animate-wan-dotted-link" : undefined}
                />
                <path
                  d={WAN_RIGHT_LINK_PATH}
                  fill="none"
                  stroke={wanEffectiveOnline ? "var(--ink, #1e1b18)" : "#ef4444"}
                  strokeWidth={wanEffectiveOnline ? 3.2 : 3.8}
                  strokeDasharray={wanEffectiveOnline ? "6 6" : "10 10"}
                  strokeLinecap="round"
                  mask={`url(#${baseClip}-wan-right-mask)`}
                  className={wanEffectiveOnline ? "animate-wan-dotted-link" : undefined}
                />

                {/* Crisp Arrowhead on Left LAN Central Switch */}
                {wanBridgeGrowT > 0.08 && (
                  <g
                    transform={`translate(${SWITCH_SHADOW_X + 88}, ${SWITCH_SHADOW_Y + 6}) rotate(180)`}
                    opacity={Math.min(1, wanBridgeGrowT * 4)}
                  >
                    <path
                      d="M 0 0 L -14 -7 L -10.5 0 L -14 7 Z"
                      fill={wanEffectiveOnline ? "var(--ink, #1e1b18)" : "#ef4444"}
                    />
                  </g>
                )}

                {/* Crisp Arrowhead entering Right LAN Central Switch */}
                {wanBridgeGrowT > 0.94 && (
                  <g
                    transform={`translate(${SWITCH_SHADOW_X + RIGHT_LAN_DX - 96}, ${SWITCH_SHADOW_Y + RIGHT_LAN_DY + 6})`}
                    opacity={Math.min(1, (wanBridgeGrowT - 0.94) / 0.06)}
                  >
                    <path
                      d="M 0 0 L -14 -7 L -10.5 0 L -14 7 Z"
                      fill={wanEffectiveOnline ? "var(--ink, #1e1b18)" : "#ef4444"}
                    />
                  </g>
                )}

                {/* Live Cross-WAN Packets Flowing Left LAN -> WAN -> Right LAN & Back */}
                {wanPacketsActive && wanEffectiveOnline && (
                  <>
                    <g>
                      <circle r={13} fill="rgba(245, 158, 11, 0.32)" />
                      <circle
                        r={6.8}
                        fill="#f59e0b"
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                      <animateMotion
                        dur="3.8s"
                        repeatCount="indefinite"
                        path={WAN_FULL_PACKET_OUT_PATH}
                      />
                    </g>
                    <g>
                      <circle r={13} fill="rgba(16, 185, 129, 0.3)" />
                      <circle
                        r={6.8}
                        fill="#10b981"
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                      <animateMotion
                        dur="3.8s"
                        begin="-1.9s"
                        repeatCount="indefinite"
                        path={WAN_FULL_PACKET_BACK_PATH}
                      />
                    </g>
                  </>
                )}

                {/* Stage 9 (Step 10): Interactive Cut Badge on the WAN Link */}
                {stage === 9 && (
                  <g
                    transform={`translate(${WAN_CUT_X}, ${WAN_CUT_Y})`}
                    style={{ cursor: "pointer" }}
                    onClick={handleToggleWan}
                  >
                    {wanOnline ? (
                      <>
                        <rect
                          x={-54}
                          y={-15}
                          width={108}
                          height={30}
                          rx={15}
                          fill="#fff7ed"
                          stroke="#ea580c"
                          strokeWidth={2}
                        />
                        <text
                          x={0}
                          y={5}
                          textAnchor="middle"
                          fill="#9a3412"
                          fontSize={12.5}
                          fontWeight={800}
                          fontFamily="'Space Grotesk', sans-serif"
                        >
                          ✂ CUT WAN
                        </text>
                      </>
                    ) : (
                      <>
                        <circle
                          cx={0}
                          cy={0}
                          r={20}
                          fill="#ef4444"
                          stroke="#ffffff"
                          strokeWidth={2.5}
                        />
                        <text
                          x={0}
                          y={7}
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize={21}
                          fontWeight={800}
                          fontFamily="'Space Grotesk', sans-serif"
                        >
                          ✕
                        </text>
                        <rect
                          x={-114}
                          y={-48}
                          width={228}
                          height={24}
                          rx={12}
                          fill="#fee2e2"
                          stroke="#dc2626"
                          strokeWidth={1.8}
                        />
                        <text
                          x={0}
                          y={-32}
                          textAnchor="middle"
                          fill="#991b1b"
                          fontSize={11.5}
                          fontWeight={800}
                          fontFamily="'Space Grotesk', sans-serif"
                        >
                          ✕ ISP / WAN LINK CUT · CLICK TO FIX
                        </text>
                      </>
                    )}

                    {/* Impact Burst when WAN Ping fails at the cut link */}
                    {wanProbe.active && wanProbe.blocked && wanProbe.droppedAtCut && (
                      <g key={`wan-drop-${wanProbe.seq}`}>
                        <circle
                          cx={0}
                          cy={0}
                          r={34}
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth={3.5}
                          style={{
                            transformBox: "fill-box",
                            transformOrigin: "center",
                            animation: "landing-shadow-ring 650ms ease-out both",
                          }}
                        />
                        <rect
                          x={-54}
                          y={26}
                          width={108}
                          height={22}
                          rx={11}
                          fill="#991b1b"
                          stroke="#ffffff"
                          strokeWidth={1.5}
                        />
                        <text
                          x={0}
                          y={41}
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize={11}
                          fontWeight={800}
                          fontFamily="'Space Grotesk', sans-serif"
                        >
                          ✕ DROPPED!
                        </text>
                      </g>
                    )}
                  </g>
                )}

                {/* Stage 9 (Step 10): One-Shot WAN Ping Probe Packet */}
                {stage === 9 && wanProbe.active && (
                  wanProbe.blocked ? (
                    <g key={`wp-fail-${wanProbe.seq}`}>
                      <circle r={15} fill="rgba(239, 68, 68, 0.34)" />
                      <circle
                        r={8}
                        fill="#ef4444"
                        stroke="#ffffff"
                        strokeWidth={2.2}
                      />
                      <animateMotion
                        dur="0.56s"
                        repeatCount="1"
                        fill="freeze"
                        path={WAN_LEFT_TO_CUT_PATH}
                      />
                    </g>
                  ) : (
                    <g key={`wp-ok-${wanProbe.seq}`}>
                      <circle r={15} fill="rgba(245, 158, 11, 0.36)" />
                      <circle
                        r={8}
                        fill="#f59e0b"
                        stroke="#ffffff"
                        strokeWidth={2.2}
                      />
                      <animateMotion
                        dur="1.15s"
                        repeatCount="1"
                        fill="freeze"
                        path={WAN_FULL_PACKET_OUT_PATH}
                      />
                    </g>
                  )
                )}
              </g>
            )}

            {/* 3. Plump "WAN" Cloud in the Bottom-Center (Clickable in Stage 9 to cut/restore) */}
            <g
              transform={`translate(${WAN_CLOUD_CX}, ${WAN_CLOUD_CY})`}
              style={stage === 9 ? { cursor: "pointer" } : undefined}
              onClick={stage === 9 ? handleToggleWan : undefined}
            >
              <g className={stage === 9 ? undefined : "animate-wan-cloud-enter"}>
                <g className="animate-wan-cloud-bob">
                  {/* Soft Ground Drop Shadow */}
                  <ellipse
                    cx={0}
                    cy={122}
                    rx={225}
                    ry={32}
                    fill="#1e1b18"
                    opacity={0.1}
                  />

                  {/* Layered Fluffy Cloud Silhouette */}
                  <path
                    d="M -185 72
                       C -255 72, -285 18, -245 -28
                       C -255 -84, -195 -122, -135 -102
                       C -98 -155, -8 -162, 42 -118
                       C 98 -154, 188 -128, 198 -64
                       C 262 -52, 282 18, 234 58
                       C 218 96, 152 106, 108 88
                       C 64 118, -36 120, -82 90
                       C -124 106, -168 94, -185 72 Z"
                    fill={wanEffectiveOnline ? "#82b4f4" : "#cbd5e1"}
                    stroke={wanEffectiveOnline ? "#4b89dc" : "#64748b"}
                    strokeWidth={3.5}
                    strokeLinejoin="round"
                  />

                  {/* Subtle Inner Top Cloud Sheen */}
                  <path
                    d="M -218 -24
                       C -225 -68, -178 -100, -130 -84
                       C -94 -132, -14 -138, 34 -98
                       C 84 -130, 162 -108, 174 -54"
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity={wanEffectiveOnline ? 0.48 : 0.35}
                    strokeWidth={6}
                    strokeLinecap="round"
                  />

                  {/* Bold "WAN" Label inside the Cloud */}
                  <text
                    x={4}
                    y={18}
                    textAnchor="middle"
                    fill={wanEffectiveOnline ? "#f5a623" : "#475569"}
                    stroke={wanEffectiveOnline ? "#b4690e" : "#1e293b"}
                    strokeWidth={1.6}
                    paintOrder="stroke"
                    fontSize={88}
                    fontWeight={800}
                    letterSpacing="0.04em"
                    fontFamily="'Space Grotesk', sans-serif"
                  >
                    WAN
                  </text>

                  {/* Stage 9 Status Pill beneath Cloud */}
                  {stage === 9 && (
                    <>
                      <rect
                        x={-140}
                        y={64}
                        width={280}
                        height={30}
                        rx={15}
                        fill={wanOnline ? "#d1fae5" : "#fee2e2"}
                        stroke={wanOnline ? "#059669" : "#dc2626"}
                        strokeWidth={2}
                      />
                      <text
                        x={0}
                        y={84}
                        textAnchor="middle"
                        fill={wanOnline ? "#065f46" : "#991b1b"}
                        fontSize={14.5}
                        fontWeight={800}
                        letterSpacing="0.02em"
                        fontFamily="'Space Grotesk', sans-serif"
                      >
                        {wanOnline
                          ? "● WAN / INTERNET ONLINE"
                          : "✕ WAN / INTERNET OFFLINE"}
                      </text>
                    </>
                  )}
                </g>
              </g>
            </g>
          </g>
          );
        })()}

        {/* =================================================================
            PART 9: STAGE 7 (Step 8) — BOTTOM-RIGHT OFFLINE ROUTER Q&A CARD
            Exact match to reference mockup in NetTrace cream + lavender style!
           ================================================================= */}
        {stage === 7 && (
          <g transform="translate(465, 515)">
            <g
              className="animate-card-slide"
              style={{ animationDelay: "520ms" }}
            >
              {/* Tactile Dark Offset Shadow */}
              <rect
                x={4}
                y={5}
                width={505}
                height={142}
                rx={8}
                fill="#1e1b18"
                opacity={0.16}
              />
              {/* Main Warm-Cream Card Body */}
              <rect
                x={0}
                y={0}
                width={505}
                height={142}
                rx={8}
                fill="#f6ebd1"
                stroke="#1e1b18"
                strokeWidth={2}
              />

              {/* Lavender Inner Question Banner */}
              <rect
                x={14}
                y={14}
                width={477}
                height={42}
                rx={6}
                fill="#e2d8f3"
                stroke="#1e1b18"
                strokeWidth={1.3}
              />
              <text
                x={28}
                y={40.5}
                fill="#1e1b18"
                fontSize={18}
                fontWeight={800}
                fontFamily="'Space Grotesk', sans-serif"
              >
                1. Does a router need the internet to work?
              </text>

              {/* Two-Line Answer Text */}
              <text
                x={18}
                y={88}
                fill="#1e1b18"
                fontSize={18}
                fontWeight={600}
                fontFamily="'Space Grotesk', sans-serif"
              >
                No. A router can work without an internet
              </text>
              <text
                x={18}
                y={116}
                fill="#1e1b18"
                fontSize={18}
                fontWeight={600}
                fontFamily="'Space Grotesk', sans-serif"
              >
                connection.
              </text>
            </g>
          </g>
        )}

        {/* =================================================================
            PART 10: STAGE 10 (Step 11) — CLOUD VPC SUBNETTING (10.0.0.0/16 -> 3 × /24)
           ================================================================= */}
        {stage === 10 && (
          <g key="stage-10-cloud-vpc">
            {/* 1. Top Cloud VPC Banner Pill */}
            <g transform="translate(5455, 62)">
              <g className="animate-pill-pop">
                <rect
                  x={-236}
                  y={-13}
                  width={472}
                  height={26}
                  rx={13}
                  fill="#dbeafe"
                  stroke="#1e1b18"
                  strokeWidth={1.6}
                />
                <text
                  x={0}
                  y={3.8}
                  textAnchor="middle"
                  fill="#1e1b18"
                  fontSize={10.2}
                  fontWeight={800}
                  fontFamily="'DM Mono', monospace"
                >
                  CLOUD VPC · 10.0.0.0/16  (65,536 IPs = 256 × /24)
                </text>
              </g>
            </g>

            {/* 2. Address Space Carving Bar (10.0.0.0/16 -> 3 /24s + 253 Free /24s) */}
            <g transform="translate(5075, 86)">
              <rect
                x={0}
                y={0}
                width={760}
                height={32}
                rx={7}
                fill="#f6ebd1"
                stroke="#1e1b18"
                strokeWidth={1.4}
              />
              {VPC_TIERS.map((tier, idx) => {
                const slotX = 6 + idx * 136;
                const slotCenterX = 5075 + slotX + 64;
                const active = selectedVpcTier === tier.id;
                return (
                  <g key={`vpc-slot-${tier.id}`}>
                    <path
                      d={`M ${slotX + 64} 32 C ${slotX + 64} 64, ${tier.cx - 5075} 52, ${tier.cx - 5075} 74`}
                      fill="none"
                      stroke={tier.accent}
                      strokeOpacity={active ? 0.9 : 0.48}
                      strokeWidth={active ? 2 : 1.4}
                      strokeDasharray="4 4"
                    />
                    <g
                      transform={`translate(${slotX}, 4)`}
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSelectVpcTier(tier.id)}
                    >
                      <rect
                        x={0}
                        y={0}
                        width={128}
                        height={24}
                        rx={5}
                        fill={tier.tint}
                        stroke={active ? tier.accent : "#1e1b18"}
                        strokeWidth={active ? 2 : 1.1}
                      />
                      <text
                        x={64}
                        y={15.5}
                        textAnchor="middle"
                        fill="#111111"
                        fontSize={9}
                        fontWeight={800}
                        fontFamily="'DM Mono', monospace"
                      >
                        {tier.cidr}
                      </text>
                    </g>
                    <circle
                      cx={slotCenterX - 5075}
                      cy={32}
                      r={2.5}
                      fill={tier.accent}
                    />
                  </g>
                );
              })}
              <rect
                x={414}
                y={4}
                width={340}
                height={24}
                rx={5}
                fill="#faf4e4"
                stroke="#9ca3af"
                strokeWidth={1.1}
                strokeDasharray="4 3"
              />
              <text
                x={584}
                y={19.5}
                textAnchor="middle"
                fill="#57534e"
                fontSize={8.8}
                fontWeight={700}
                fontFamily="'DM Mono', monospace"
              >
                10.0.4.0 – 10.0.255.0  (253 Free /24 Blocks)
              </text>
            </g>

            {/* 3. Outer Cloud VPC Isometric Boundary */}
            <ellipse
              cx={5455}
              cy={248}
              rx={462}
              ry={126}
              fill="rgba(59, 130, 246, 0.045)"
              stroke="#2563eb"
              strokeWidth={2}
              strokeDasharray="10 6"
            />

            {/* 4. Internet Entry Node + Tier Cables */}
            <g transform="translate(4946, 238)">
              <circle
                cx={0}
                cy={0}
                r={26}
                fill="#f6ebd1"
                stroke="#1e1b18"
                strokeWidth={1.6}
              />
              <circle
                cx={0}
                cy={-4}
                r={9}
                fill="#bfdbfe"
                stroke="#1d4ed8"
                strokeWidth={1.3}
              />
              <ellipse
                cx={0}
                cy={-4}
                rx={4.2}
                ry={9}
                fill="none"
                stroke="#1d4ed8"
                strokeWidth={1}
              />
              <line
                x1={-9}
                y1={-4}
                x2={9}
                y2={-4}
                stroke="#1d4ed8"
                strokeWidth={1}
              />
              <text
                x={0}
                y={16}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={6.8}
                fontWeight={800}
                fontFamily="'Space Grotesk', sans-serif"
              >
                INTERNET
              </text>
            </g>

            {[
              [4974, 5044],
              [5266, 5344],
              [5566, 5644],
            ].map(([x1, x2], i) => (
              <g key={`vpc-wire-${i}`}>
                <line
                  x1={x1}
                  y1={238}
                  x2={x2}
                  y2={238}
                  stroke="var(--ink, #1e1b18)"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${x2} 238 L ${x2 - 8} 233.5 L ${x2 - 6} 238 L ${x2 - 8} 242.5 Z`}
                  fill="var(--ink, #1e1b18)"
                />
              </g>
            ))}

            {/* 5. Three /24 Subnet Pads + 3D Isometric Hardware */}
            {VPC_BOX_LAYOUT.map((tier) => {
              const active = selectedVpcTier === tier.id;
              const cuboidCls =
                tier.id === 0
                  ? "octet-cuboid-0"
                  : tier.id === 1
                    ? "octet-cuboid-1"
                    : "vpc-cuboid-db";
              const isBlockedTarget = vpcFlowMode === "blocked" && tier.id === 2;
              return (
                <g key={`vpc-tier-${tier.id}`}>
                  <ellipse
                    cx={tier.cx}
                    cy={tier.cy}
                    rx={110}
                    ry={64}
                    fill={tier.tint}
                    fillOpacity={active ? 0.55 : 0.28}
                    stroke={isBlockedTarget ? "#dc2626" : tier.accent}
                    strokeWidth={active || isBlockedTarget ? 2.6 : 1.6}
                    strokeDasharray={active ? undefined : "6 4"}
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSelectVpcTier(tier.id)}
                  />

                  <ellipse
                    cx={tier.cx}
                    cy={tier.cy + 14}
                    rx={48}
                    ry={20}
                    fill="#1e1b18"
                    opacity={0.14}
                    pointerEvents="none"
                  />

                  <g
                    className="animate-cuboid-drop"
                    style={{ animationDelay: `${80 + tier.id * 90}ms` }}
                  >
                    <Press
                      label={`${tier.title} (${tier.cidr}) — ${tier.role}`}
                      onPress={() => handleSelectVpcTier(tier.id)}
                      data-hot={active}
                      className={cuboidCls}
                    >
                      <g>
                        <Box
                          x={tier.boxX}
                          y={tier.boxY}
                          z={active ? 7 : 2}
                          w={VPC_BOX_W}
                          d={VPC_BOX_D}
                          h={tier.id === 2 ? 22 : tier.id === 1 ? 18 : 14}
                          r={8}
                          top={
                            <>
                              <rect
                                className="ik-detail"
                                x={4.5}
                                y={4.5}
                                width={VPC_BOX_W - 9}
                                height={VPC_BOX_D - 9}
                                rx={6}
                                opacity={0.55}
                              />
                              <circle cx={13} cy={13} r={2.3} fill={tier.accent} />
                              <circle cx={20} cy={13} r={2.3} fill="#10b981" />
                              <text
                                x={VPC_BOX_W / 2}
                                y={VPC_BOX_D / 2 + 6}
                                textAnchor="middle"
                                fill="#111827"
                                fontSize={14}
                                fontWeight={800}
                                fontFamily="'Space Grotesk', sans-serif"
                              >
                                {tier.badge}
                              </text>
                            </>
                          }
                        />
                      </g>
                    </Press>
                  </g>

                  <g
                    transform={`translate(${tier.cx}, ${tier.cy - 48})`}
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSelectVpcTier(tier.id)}
                  >
                    <rect
                      x={-48}
                      y={-10}
                      width={96}
                      height={20}
                      rx={10}
                      fill="#ffffff"
                      stroke={tier.accent}
                      strokeWidth={1.3}
                    />
                    <text
                      x={0}
                      y={3.2}
                      textAnchor="middle"
                      fill="#1e1b18"
                      fontSize={8.5}
                      fontWeight={800}
                      fontFamily="'DM Mono', monospace"
                    >
                      {tier.sampleIp}
                    </text>
                  </g>

                  <g
                    transform={`translate(${tier.cx}, ${tier.cy + 84})`}
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSelectVpcTier(tier.id)}
                  >
                    <rect
                      x={-98}
                      y={-13}
                      width={196}
                      height={26}
                      rx={7}
                      fill={active ? tier.tint : "#f6ebd1"}
                      stroke={active ? tier.accent : "#1e1b18"}
                      strokeWidth={active ? 2 : 1.4}
                    />
                    <text
                      x={0}
                      y={3.5}
                      textAnchor="middle"
                      fill="#111111"
                      fontSize={9.2}
                      fontWeight={800}
                      fontFamily="'Space Grotesk', sans-serif"
                    >
                      {`${tier.id + 1}. ${tier.title} · ${tier.cidr}`}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* 6. Live Packets: Normal 3-Tier Flow vs Blocked Direct Internet -> DB Attempt */}
            {vpcFlowMode === "normal" ? (
              <g key={`vpc-flow-ok-${vpcProbeSeq}`} pointerEvents="none">
                <g>
                  <circle r={10} fill="rgba(37, 99, 235, 0.3)" />
                  <circle
                    r={5.2}
                    fill="#2563eb"
                    stroke="#ffffff"
                    strokeWidth={1.6}
                  />
                  <animateMotion
                    dur="3.4s"
                    repeatCount="indefinite"
                    path={VPC_FLOW_OUT_PATH}
                  />
                </g>
                <g>
                  <circle r={10} fill="rgba(16, 185, 129, 0.3)" />
                  <circle
                    r={5.2}
                    fill="#10b981"
                    stroke="#ffffff"
                    strokeWidth={1.6}
                  />
                  <animateMotion
                    dur="3.4s"
                    begin="-1.7s"
                    repeatCount="indefinite"
                    path={VPC_FLOW_BACK_PATH}
                  />
                </g>
              </g>
            ) : (
              <g key={`vpc-flow-block-${vpcProbeSeq}`} pointerEvents="none">
                <path
                  d={VPC_BLOCK_ATTACK_PATH}
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth={2.6}
                  strokeDasharray="6 6"
                />
                <g>
                  <circle r={11} fill="rgba(239, 68, 68, 0.34)" />
                  <circle
                    r={6}
                    fill="#ef4444"
                    stroke="#ffffff"
                    strokeWidth={1.8}
                  />
                  <animateMotion
                    dur="1.15s"
                    repeatCount="indefinite"
                    path={VPC_BLOCK_ATTACK_PATH}
                  />
                </g>
                <g transform="translate(5648, 282)">
                  <circle
                    cx={0}
                    cy={0}
                    r={14}
                    fill="#ef4444"
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                  <text
                    x={0}
                    y={4.5}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize={13}
                    fontWeight={800}
                    fontFamily="'Space Grotesk', sans-serif"
                  >
                    ✕
                  </text>
                  <rect
                    x={-84}
                    y={-34}
                    width={168}
                    height={19}
                    rx={9.5}
                    fill="#fee2e2"
                    stroke="#dc2626"
                    strokeWidth={1.4}
                  />
                  <text
                    x={0}
                    y={-21.5}
                    textAnchor="middle"
                    fill="#991b1b"
                    fontSize={8.5}
                    fontWeight={800}
                    fontFamily="'Space Grotesk', sans-serif"
                  >
                    ✕ BLOCKED · PRIVATE DB
                  </text>
                </g>
              </g>
            )}
          </g>
        )}

        {stage < 6 && <Cursor at={R_KEY_TOP} phase={demo.phase} />}
      </g>
    </Plate>

    {/* Stage 10 (Step 11): Compact Screen-Pinned Cloud VPC Rail */}
    {stage === 10 && (
      <div className="cidr-screen-rail vpc-compact-rail">
        <div
          key={`vpc-info-${activeVpcTier.id}`}
          className="stage-screen-card cidr-info-card vpc-info-card"
          role="region"
          aria-label={`Selected VPC tier ${activeVpcTier.cidr}`}
        >
          <div
            className="vpc-info-head"
            style={{
              backgroundColor: activeVpcTier.tint,
              borderColor: activeVpcTier.accent,
            }}
          >
            <b>{activeVpcTier.cidr}</b> · {activeVpcTier.title}
          </div>

          <div className="cidr-info-card__body">
            <div className="vpc-kv-grid">
              <div className="vpc-kv-k">Role</div>
              <div className="vpc-kv-v">{activeVpcTier.role}</div>
              <div className="vpc-kv-k">Range</div>
              <div className="vpc-kv-v is-mono">{activeVpcTier.range}</div>
              <div className="vpc-kv-k">Access</div>
              <div className="vpc-kv-v">{activeVpcTier.access}</div>
              <div className="vpc-kv-k">Usable</div>
              <div className="vpc-kv-v is-good">254 hosts (2⁸−2)</div>
            </div>
          </div>
        </div>

        <div
          className="stage-screen-card cidr-screen-card vpc-lab-card"
          role="region"
          aria-label="Cloud VPC subnet controls"
        >
          <div className="vpc-lab-head">VPC 10.0.0.0/16</div>

          <div className="vpc-tier-grid">
            {VPC_TIERS.map((tier) => {
              const active = selectedVpcTier === tier.id;
              return (
                <button
                  key={`vpc-btn-${tier.id}`}
                  type="button"
                  className={`vpc-tier-btn${active ? " is-active" : ""}`}
                  onClick={() => handleSelectVpcTier(tier.id)}
                >
                  {tier.short}
                </button>
              );
            })}
          </div>

          <div className="vpc-flow-grid">
            <button
              type="button"
              className={`vpc-flow-btn is-normal${vpcFlowMode === "normal" ? " is-active" : ""}`}
              onClick={() => handleTriggerVpcFlow("normal")}
            >
              3-Tier Flow
            </button>
            <button
              type="button"
              className={`vpc-flow-btn is-blocked${vpcFlowMode === "blocked" ? " is-active" : ""}`}
              onClick={() => handleTriggerVpcFlow("blocked")}
            >
              Block DB Test
            </button>
          </div>

          <div
            className={`vpc-feedback ${
              vpcFlowMode === "normal" ? "is-ok" : "is-fail"
            }`}
          >
            {vpcFlowMode === "normal"
              ? "✓ HTTPS → LB (.1) → App (.2) → DB (.3)"
              : "✕ Blocked! DB (.3) is private — App only."}
          </div>
        </div>
      </div>
    )}

    {/* Stage 9 (Step 10): Compact Screen-Pinned LAN vs WAN Offline Lab */}
    {stage === 9 && (
      <div className="cidr-screen-rail lan-wan-rail">
        <div className="stage-screen-card cidr-info-card lan-wan-compare-card">
          <div className="lan-wan-status-strip">
            <span className="lan-wan-status-pill is-online">LAN 1 ✓</span>
            <span
              className={`lan-wan-status-pill ${
                wanOnline ? "is-online" : "is-offline"
              }`}
            >
              {wanOnline ? "WAN ✓" : "WAN ✕"}
            </span>
          </div>

          <div className="cidr-info-card__body">
            <div className="lan-wan-mini-grid">
              <div className="lan-wan-cell is-head is-key" />
              <div className="lan-wan-cell is-head is-lan">LAN</div>
              <div className="lan-wan-cell is-head is-wan">WAN</div>

              <div className="lan-wan-cell is-key">Scope</div>
              <div className="lan-wan-cell is-lan">Room</div>
              <div className="lan-wan-cell is-wan">Global</div>

              <div className="lan-wan-cell is-key">Speed</div>
              <div className="lan-wan-cell is-lan">&lt;1 ms</div>
              <div className="lan-wan-cell is-wan">10–100 ms</div>

              <div className="lan-wan-cell is-key">Internet</div>
              <div className="lan-wan-cell is-lan is-good">No ✓</div>
              <div className="lan-wan-cell is-wan is-req">Yes</div>
            </div>
          </div>
        </div>

        <div className="stage-screen-card cidr-screen-card lan-wan-lab-card">
          <div className="lan-wan-lab-head">LAN vs WAN LAB</div>

          <button
            type="button"
            className={`lan-wan-cut-btn ${wanOnline ? "is-online" : "is-offline"}`}
            onClick={handleToggleWan}
          >
            {wanOnline ? "✂ Cut Internet (WAN)" : "↻ Restore Internet (WAN)"}
          </button>

          <div className="lan-wan-probe-grid">
            <button
              type="button"
              className="lan-wan-probe-btn is-local"
              onClick={handleTestLocalPrint}
            >
              Print .2→.3
            </button>
            <button
              type="button"
              className="lan-wan-probe-btn is-wan"
              onClick={handleTestWanPing}
            >
              Ping 1→2
            </button>
          </div>

          <div className={`lan-wan-feedback is-${labFeedback.kind}`}>
            {labFeedback.text}
          </div>
        </div>
      </div>
    )}
    </div>
  );
}
