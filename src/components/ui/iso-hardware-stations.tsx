import { Box, Press, curve, front, project } from "react-isokit";

const COS_30 = Math.cos(Math.PI / 6);

export function isoFromScreen(sx: number, sy: number): [number, number] {
  const diff = sx / COS_30;
  const sum = sy * 2;
  return [(diff + sum) / 2, (sum - diff) / 2];
}

export type HighlightTone = "emerald" | "blue" | "violet" | "amber" | null;

const TONE_MAP = {
  emerald: { stroke: "#059669", fill: "#d1fae5", chip: "#10b981" },
  blue: { stroke: "#2563eb", fill: "#dbeafe", chip: "#3b82f6" },
  violet: { stroke: "#7c3aed", fill: "#ede9fe", chip: "#8b5cf6" },
  amber: { stroke: "#d97706", fill: "#fef3c7", chip: "#f59e0b" },
} as const;

interface BaseStationProps {
  sx: number;
  sy: number;
  title: string;
  ipLabel: string;
  highlightTone?: HighlightTone;
  roleBadge?: string;
  onPress?: () => void;
}

function renderFloorHighlight(
  sx: number,
  sy: number,
  rx: number,
  ry: number,
  tone: HighlightTone,
) {
  if (!tone) return null;
  const c = TONE_MAP[tone];
  return (
    <ellipse
      cx={sx}
      cy={sy + 8}
      rx={rx}
      ry={ry}
      fill={c.fill}
      fillOpacity={0.38}
      stroke={c.stroke}
      strokeWidth={3}
      strokeDasharray="8 5"
      pointerEvents="none"
    />
  );
}

function renderRoleBadge(
  sx: number,
  sy: number,
  roleBadge: string | undefined,
  tone: HighlightTone,
) {
  if (!roleBadge) return null;
  const c = tone ? TONE_MAP[tone] : TONE_MAP.emerald;
  const w = Math.max(58, roleBadge.length * 7.8 + 18);
  return (
    <g transform={`translate(${sx}, ${sy})`} pointerEvents="none">
      <rect
        x={-w / 2}
        y={-12}
        width={w}
        height={24}
        rx={12}
        fill={c.chip}
        stroke="#1e1b18"
        strokeWidth={1.6}
      />
      <text
        x={0}
        y={4}
        textAnchor="middle"
        fill="#ffffff"
        fontSize={11}
        fontWeight={800}
        letterSpacing="0.04em"
        fontFamily="'Space Grotesk', sans-serif"
      >
        {roleBadge}
      </text>
    </g>
  );
}

function BasePlaque({
  x,
  y,
  w,
  title,
  ipLabel,
  tone,
}: {
  x: number;
  y: number;
  w: number;
  title: string;
  ipLabel: string;
  tone: HighlightTone;
}) {
  const c = tone ? TONE_MAP[tone] : null;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={0}
        y={0}
        width={w}
        height={40}
        rx={6}
        fill={c ? c.fill : "#f6ebd1"}
        stroke={c ? c.stroke : "#1e1b18"}
        strokeWidth={c ? 1.8 : 1.3}
      />
      <text
        x={w / 2}
        y={13}
        textAnchor="middle"
        fill="#1e1b18"
        fontSize={8.2}
        fontWeight={800}
        fontFamily="'Space Grotesk', sans-serif"
      >
        {title}
      </text>
      <rect
        x={6}
        y={18.5}
        width={w - 12}
        height={16.5}
        rx={4}
        fill={c ? "#ffffff" : "#e7bfd7"}
        stroke="#1e1b18"
        strokeWidth={0.9}
      />
      <text
        x={w / 2}
        y={29.5}
        textAnchor="middle"
        fill="#1e1b18"
        fontSize={7.2}
        fontWeight={700}
        fontFamily="'DM Mono', monospace"
      >
        {ipLabel}
      </text>
    </g>
  );
}

/* ============================================================================
   1. REAL 3D DUAL-ANTENNA WI-FI ROUTER (Exact Lesson 2 Architecture)
   ============================================================================ */
interface RealRouterProps extends BaseStationProps {
  badge?: string;
  showWifi?: boolean;
}

export function RealRouterStation({
  sx,
  sy,
  title,
  ipLabel,
  badge = "LAN",
  showWifi = true,
  highlightTone = null,
  roleBadge,
  onPress,
}: RealRouterProps) {
  const [isoCx, isoCy] = isoFromScreen(sx, sy);
  const bx = isoCx - 88;
  const by = isoCy - 74;

  const base = { x: bx, y: by, z: 0, w: 176, d: 148, h: 9 };
  const feet = [
    { x: bx + 24, y: by + 20, z: base.h, w: 18, d: 14, h: 4 },
    { x: bx + 134, y: by + 20, z: base.h, w: 18, d: 14, h: 4 },
    { x: bx + 24, y: by + 68, z: base.h, w: 18, d: 14, h: 4 },
    { x: bx + 134, y: by + 68, z: base.h, w: 18, d: 14, h: 4 },
  ];
  const body = { x: bx + 18, y: by + 16, z: base.h + 4, w: 140, d: 68, h: 20 };
  const topDeck = { x: bx + 20, y: by + 18, z: body.z + body.h, w: 136, d: 64, h: 6 };
  const antLBase = { x: bx + 28, y: by + 8, z: body.z + 8, w: 12, d: 12, h: 10 };
  const antLMast = { x: bx + 30, y: by + 10, z: antLBase.z + antLBase.h, w: 8, d: 8, h: 58 };
  const antRBase = { x: bx + 136, y: by + 8, z: body.z + 8, w: 12, d: 12, h: 10 };
  const antRMast = { x: bx + 138, y: by + 10, z: antRBase.z + antRBase.h, w: 8, d: 8, h: 58 };
  const key = { x: bx + 116, y: by + 104, z: base.h, w: 48, d: 24, h: 5.5 };

  const [wifiX, wifiY] = project(
    topDeck.x + topDeck.w / 2,
    topDeck.y + topDeck.d / 2,
    topDeck.z + topDeck.h + 22,
  );
  const accent = highlightTone ? TONE_MAP[highlightTone].chip : "#3b82f6";

  return (
    <g
      style={onPress ? { cursor: "pointer" } : undefined}
      onClick={onPress}
    >
      {renderFloorHighlight(sx, sy, 108, 54, highlightTone)}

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
                key={`rb-${cx}-${cy}`}
                className="ik-fill"
                cx={cx}
                cy={cy}
                r={1.7}
              />
            ))}
            <path className="ik-detail" d={`M 12 91 h ${base.w - 24}`} />
            <BasePlaque
              x={14}
              y={96}
              w={96}
              title={title}
              ipLabel={ipLabel}
              tone={highlightTone}
            />
          </>
        }
      />

      {feet.map((f, i) => (
        <Box key={`rf-${i}`} {...f} r={2} className="router-dark-chassis" />
      ))}

      <Box {...antLBase} r={2.5} className="router-dark-chassis" />
      <Box {...antLMast} r={2.5} className="router-dark-chassis" />
      <Box {...antRBase} r={2.5} className="router-dark-chassis" />
      <Box {...antRMast} r={2.5} className="router-dark-chassis" />

      <Box
        {...body}
        r={7}
        className="router-dark-chassis"
        front={
          <>
            <rect
              x={8}
              y={5}
              width={66}
              height={10}
              rx={2.5}
              fill="#090d16"
              stroke="#475569"
              strokeWidth={1}
            />
            {[0, 1, 2, 3].map((k) => (
              <circle
                key={`rled-${k}`}
                cx={16 + k * 15}
                cy={10}
                r={2.1}
                fill={k === 0 ? "#10b981" : accent}
              />
            ))}
            <rect
              x={84}
              y={6}
              width={44}
              height={8}
              rx={2}
              fill="#1e293b"
              stroke="#64748b"
              strokeWidth={0.8}
            />
          </>
        }
        side={
          <>
            {Array.from({ length: 6 }, (_, k) => (
              <line
                key={`rs-v-${k}`}
                x1={10 + k * 8.5}
                y1={5}
                x2={10 + k * 8.5}
                y2={15}
                stroke="#475569"
                strokeWidth={1.3}
                strokeLinecap="round"
              />
            ))}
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
              x={5}
              y={5}
              width={topDeck.w - 10}
              height={topDeck.d - 10}
              rx={4.5}
            />
            {Array.from({ length: 4 }, (_, k) => (
              <path
                key={`vl-${k}`}
                className="ik-detail"
                d={`M 14 ${15 + k * 10.5} h 24`}
              />
            ))}
            {Array.from({ length: 4 }, (_, k) => (
              <path
                key={`vr-${k}`}
                className="ik-detail"
                d={`M ${topDeck.w - 38} ${15 + k * 10.5} h 24`}
              />
            ))}
            <g transform={`translate(${topDeck.w / 2}, ${topDeck.d / 2})`}>
              <circle
                cx={0}
                cy={0}
                r={14}
                fill="#f8fafc"
                stroke="#1e1b18"
                strokeWidth={1.4}
              />
              <text
                x={0}
                y={2.5}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={7}
                fontWeight={800}
                fontFamily="'Space Grotesk', sans-serif"
              >
                {badge}
              </text>
            </g>
          </>
        }
      />

      <Press
        label={`Inspect ${title} (${ipLabel})`}
        onPress={() => onPress?.()}
        data-hot={Boolean(highlightTone)}
      >
        <g>
          <Box
            {...key}
            r={5}
            top={
              <>
                <text
                  className="ik-label fw-key"
                  x={4.5}
                  y={14.2}
                  style={{ fontSize: "6px", letterSpacing: "0.05em" }}
                >
                  ROUTER
                </text>
                <circle
                  cx={key.w - 6.5}
                  cy={key.d / 2}
                  r={2.8}
                  fill={accent}
                  stroke="#1e1b18"
                  strokeWidth={1}
                />
              </>
            }
          />
        </g>
      </Press>

      {showWifi && (
        <g transform={`translate(${wifiX}, ${wifiY})`} pointerEvents="none">
          <circle
            cx={0}
            cy={0}
            r={4.2}
            fill={accent}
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
            d="M -21 -16 A 26 26 0 0 1 21 -16"
            fill="none"
            stroke="#60a5fa"
            strokeWidth={3.6}
            strokeLinecap="round"
          />
        </g>
      )}

      {renderRoleBadge(sx, sy - 102, roleBadge, highlightTone)}
    </g>
  );
}

/* ============================================================================
   2. REAL 3D 8-PORT GIGABIT NETWORK SWITCH (Exact Lesson 2 Architecture)
   ============================================================================ */
export function RealSwitchStation({
  sx,
  sy,
  title = "Switch",
  ipLabel,
  highlightTone = null,
  roleBadge,
  onPress,
}: BaseStationProps) {
  const [isoCx, isoCy] = isoFromScreen(sx, sy);
  const bx = isoCx - 82;
  const by = isoCy - 62;

  const base = { x: bx, y: by, z: 0, w: 164, d: 124, h: 7 };
  const body = { x: bx + 14, y: by + 14, z: base.h, w: 136, d: 88, h: 24 };
  const topCap = { x: bx + 16, y: by + 16, z: body.z + body.h, w: 132, d: 84, h: 4 };
  const ports = Array.from({ length: 8 }, (_, k) => ({
    k,
    x: 16 + k * 13.5,
    y: 9,
    w: 10.5,
    h: 9,
  }));

  return (
    <g
      style={onPress ? { cursor: "pointer" } : undefined}
      onClick={onPress}
    >
      {renderFloorHighlight(sx, sy, 98, 48, highlightTone)}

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

      <Box
        {...body}
        r={8}
        className="router-dark-chassis"
        front={
          <>
            <rect
              x={10}
              y={4.5}
              width={body.w - 20}
              height={16}
              rx={2.5}
              fill="#090d16"
              stroke="#475569"
              strokeWidth={1}
            />
            <circle cx={5.5} cy={10} r={1.6} fill="#10b981" />
            <circle
              cx={5.5}
              cy={15}
              r={1.4}
              fill={highlightTone ? "#38bdf8" : "#22c55e"}
            />
            {ports.map((p) => {
              const active = p.k < 5;
              return (
                <g key={`swp-${p.k}`}>
                  <circle
                    cx={p.x + 2.2}
                    cy={6.6}
                    r={1}
                    fill={active ? "#22c55e" : "#64748b"}
                  />
                  <circle
                    cx={p.x + p.w - 2.2}
                    cy={6.6}
                    r={1}
                    fill={active ? "#facc15" : "#475569"}
                  />
                  <rect
                    x={p.x}
                    y={p.y}
                    width={p.w}
                    height={p.h}
                    rx={1.5}
                    fill="#1e293b"
                    stroke="#64748b"
                    strokeWidth={0.8}
                  />
                </g>
              );
            })}
          </>
        }
        side={
          <>
            {Array.from({ length: 8 }, (_, k) => (
              <line
                key={`swv-${k}`}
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

      <Box
        {...topCap}
        r={7}
        className="router-dark-chassis"
        top={
          <>
            <rect
              x={4}
              y={4}
              width={topCap.w - 8}
              height={topCap.d - 8}
              rx={5}
              fill="none"
              stroke="#475569"
              strokeWidth={0.9}
            />
            <g transform={`translate(${topCap.w / 2}, ${topCap.d / 2 - 11})`}>
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <g key={`swa-${deg}`} transform={`rotate(${deg})`}>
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
            <g transform={`translate(${topCap.w / 2 - 42}, ${topCap.d - 26})`}>
              <rect
                x={0}
                y={0}
                width={84}
                height={19}
                rx={6}
                fill={highlightTone ? TONE_MAP[highlightTone].fill : "#f8fafc"}
                stroke={
                  highlightTone ? TONE_MAP[highlightTone].stroke : "#1e1b18"
                }
                strokeWidth={1.4}
              />
              <text
                x={42}
                y={12.8}
                textAnchor="middle"
                fill="#1e1b18"
                fontSize={8.2}
                fontWeight={800}
                fontFamily="'Space Grotesk', sans-serif"
              >
                {ipLabel ? `${title} · ${ipLabel}` : title}
              </text>
            </g>
          </>
        }
      />

      {renderRoleBadge(sx, sy - 66, roleBadge, highlightTone)}
    </g>
  );
}

/* ============================================================================
   3. REAL 3D ISOMETRIC LAPTOP (Exact Lesson 1 / 2 Architecture)
   ============================================================================ */
interface RealLaptopProps extends BaseStationProps {
  clipId: string;
}

export function RealLaptopStation({
  sx,
  sy,
  title,
  ipLabel,
  clipId,
  highlightTone = null,
  roleBadge,
  onPress,
}: RealLaptopProps) {
  const [isoCx, isoCy] = isoFromScreen(sx, sy);
  const bx = isoCx - 92;
  const by = isoCy - 71;

  const base = { x: bx, y: by, z: 0, w: 184, d: 142, h: 8 };
  const deck = { x: bx + 14, y: by + 16, z: base.h, w: 104, d: 70, h: 7 };
  const lid = { x: deck.x, y: deck.y, z: deck.z + deck.h, w: deck.w, d: 4, h: 64 };
  const scr = { x: 5, y: 5, w: lid.w - 10, h: 51 };
  const portZ = deck.z + deck.h / 2;
  const key = { x: deck.x + deck.w + 4, y: by + 50, z: portZ - 2.8, w: 50, d: 24, h: 5.6 };
  const plug = { x: deck.x + deck.w, y: key.y + 9, z: portZ - 1.5, w: 4, d: 6, h: 3 };
  const disc = { x: key.x + 17, y: key.y + 4.5, z: key.z + key.h, w: 15, d: 15, h: 1.6 };
  const keys = Array.from({ length: 36 }, (_, k) => ({
    k,
    x: 11.6 + (k % 12) * 6.8,
    y: 9 + Math.floor(k / 12) * 6.8,
  }));

  const accent = highlightTone ? TONE_MAP[highlightTone].chip : "#3b82f6";

  return (
    <g
      style={onPress ? { cursor: "pointer" } : undefined}
      onClick={onPress}
    >
      {renderFloorHighlight(sx, sy, 112, 54, highlightTone)}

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
            <path className="ik-detail" d={`M 12 91 h ${base.w - 24}`} />
            <BasePlaque
              x={14}
              y={95}
              w={112}
              title={title}
              ipLabel={ipLabel}
              tone={highlightTone}
            />
          </>
        }
      />

      <Box
        {...deck}
        r={6}
        top={
          <>
            {keys.map((k) => (
              <rect
                key={k.k}
                className="ik-detail"
                x={k.x}
                y={k.y}
                width={4.6}
                height={4.6}
                rx={0.9}
              />
            ))}
            <rect
              className="ik-detail"
              x={deck.w / 2 - 17}
              y={deck.d - 22}
              width={34}
              height={16}
              rx={2.5}
            />
          </>
        }
      />

      <defs>
        <clipPath id={`${clipId}-lap-scr`}>
          <rect x={scr.x} y={scr.y} width={scr.w} height={scr.h} rx={3} />
        </clipPath>
      </defs>

      <Box
        {...lid}
        r={5}
        front={
          <>
            <circle className="ik-fill" cx={lid.w / 2} cy={2.5} r={0.9} />
            <rect
              className="ik-screen"
              x={scr.x}
              y={scr.y}
              width={scr.w}
              height={scr.h}
              rx={3}
            />
            <g clipPath={`url(#${clipId}-lap-scr)`}>
              <rect
                x={scr.x}
                y={scr.y}
                width={scr.w}
                height={scr.h}
                fill={highlightTone ? "#0369a1" : "#0284c7"}
              />
              <rect
                x={scr.x + 25}
                y={scr.y + 5}
                width={scr.w - 29}
                height={35}
                rx={2}
                fill="#ffffff"
              />
              <circle cx={scr.x + 29} cy={scr.y + 8.5} r={1.1} fill="#ef4444" />
              <circle cx={scr.x + 32.5} cy={scr.y + 8.5} r={1.1} fill="#f59e0b" />
              <circle cx={scr.x + 36} cy={scr.y + 8.5} r={1.1} fill="#10b981" />
              <rect
                x={scr.x + 28}
                y={scr.y + 12}
                width={scr.w - 35}
                height={7}
                rx={1.2}
                fill={accent}
              />
              <rect
                x={scr.x}
                y={scr.y + scr.h - 7.5}
                width={scr.w}
                height={7.5}
                fill="#0f172a"
              />
              <circle
                cx={scr.x + 6}
                cy={scr.y + scr.h - 3.8}
                r={1.9}
                fill={accent}
              />
              <text
                x={scr.x + scr.w / 2 + 3}
                y={scr.y + scr.h - 2.2}
                fill="#f8fafc"
                fontSize={4.4}
                fontWeight={700}
                textAnchor="middle"
                fontFamily="'DM Mono', monospace"
              >
                {ipLabel}
              </text>
            </g>
            <path
              className="ik-detail"
              d={`M${lid.w / 2 - 12} ${lid.h - 4}h24`}
            />
          </>
        }
      />

      <Box {...plug} r={0.8} />
      <Box
        {...key}
        r={4}
        top={
          <>
            <circle
              className="ik-detail"
              cx={disc.x - key.x + disc.w / 2}
              cy={key.d / 2}
              r={disc.w / 2 + 2.4}
            />
            <circle
              cx={key.w - 6}
              cy={key.d / 2}
              r={2.8}
              fill={accent}
            />
            <path className="ik-detail" d={`M4 5v${key.d - 10}`} />
          </>
        }
      />
      <Press label={`Inspect ${title} (${ipLabel})`} onPress={() => onPress?.()}>
        <g>
          <Box
            {...disc}
            r={7}
            top={
              <rect
                className="ik-detail"
                x={4.2}
                y={4.2}
                width={6.6}
                height={6.6}
                rx={1.2}
              />
            }
          />
        </g>
      </Press>

      {renderRoleBadge(sx, sy - 92, roleBadge, highlightTone)}
    </g>
  );
}

/* ============================================================================
   4. REAL 3D DESKTOP PC / SERVER RACK / AWS EC2 (Exact Lesson 1 / 2 Rack)
   ============================================================================ */
interface RealPcRackProps extends BaseStationProps {
  lcdTop?: string;
  lcdBot?: string;
  isAwsEc2?: boolean;
}

export function RealPcRackStation({
  sx,
  sy,
  title,
  ipLabel,
  lcdTop = "HOST PC",
  lcdBot,
  isAwsEc2 = false,
  highlightTone = null,
  roleBadge,
  onPress,
}: RealPcRackProps) {
  const [isoCx, isoCy] = isoFromScreen(sx, sy);
  const bx = isoCx - 88;
  const by = isoCy - 74;

  const base = { x: bx, y: by, z: 0, w: 176, d: 148, h: 8 };
  const rack = { x: bx + 12, y: by + 12, w: 132, d: 44 };
  const post = 7;
  const plinth = { x: rack.x, y: rack.y, z: base.h, w: rack.w, d: rack.d, h: 6 };
  const z0 = plinth.z + plinth.h;
  const unit = { x: rack.x + post, y: rack.y + 1, w: rack.w - 2 * post, d: rack.d - 2 };
  const lower = { ...unit, z: z0, h: 14 };
  const core = { ...unit, z: lower.z + lower.h + 1.5, h: 50 };
  const cap = { x: rack.x, y: rack.y, z: core.z + core.h + 1.5, w: rack.w, d: rack.d, h: 6 };
  const leftPost = { x: rack.x, y: rack.y, z: z0, w: post, d: rack.d, h: cap.z - z0 };
  const rightPost = { ...leftPost, x: rack.x + rack.w - post };
  const key = { x: bx + 114, y: by + 104, z: base.h, w: 48, d: 24, h: 6 };
  const ports = Array.from({ length: 8 }, (_, k) => ({
    k,
    x: 7 + k * 13,
    activePort: k % 2 === 0,
  }));

  const accent = isAwsEc2
    ? "#ea580c"
    : highlightTone
      ? TONE_MAP[highlightTone].chip
      : "#3b82f6";

  const holes = Array.from({ length: 14 }, (_, k) => (
    <circle
      key={k}
      className="ik-fill"
      cx={post / 2}
      cy={3.5 + k * 4.5}
      r={0.65}
    />
  ));

  return (
    <g
      style={onPress ? { cursor: "pointer" } : undefined}
      onClick={onPress}
    >
      {renderFloorHighlight(sx, sy, 110, 52, highlightTone)}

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
                key={`pcb-${cx}-${cy}`}
                className="ik-fill"
                cx={cx}
                cy={cy}
                r={1.7}
              />
            ))}
            <path className="ik-detail" d={`M 12 91 h ${base.w - 24}`} />
            <BasePlaque
              x={14}
              y={96}
              w={94}
              title={title}
              ipLabel={ipLabel}
              tone={highlightTone}
            />
          </>
        }
      />

      <Box
        {...plinth}
        r={3}
        front={<path className="ik-detail" d={`M4 3h${rack.w - 8}`} />}
      />
      <Box {...leftPost} r={1.5} front={<>{holes}</>} />

      <Box
        {...lower}
        r={1.5}
        front={
          <>
            <circle cx={8} cy={lower.h / 2} r={2.2} fill={accent} />
            <circle cx={15} cy={lower.h / 2} r={1.4} fill="#f59e0b" />
            {Array.from({ length: 15 }, (_, k) => (
              <path
                key={k}
                className="ik-detail"
                d={`M${28 + k * 5.6} 3v${lower.h - 6}`}
              />
            ))}
          </>
        }
      />

      <Box
        {...core}
        r={1.5}
        className="router-dark-chassis"
        front={
          <>
            <rect
              x={7}
              y={5}
              width={60}
              height={18}
              rx={2}
              fill={isAwsEc2 ? "#431407" : "#090d16"}
              stroke={isAwsEc2 ? "#fb923c" : "#475569"}
              strokeWidth={1}
            />
            <text
              x={10}
              y={12}
              fill={isAwsEc2 ? "#fdba74" : "#38bdf8"}
              fontSize={5.5}
              fontWeight={800}
              fontFamily="'DM Mono', monospace"
            >
              {lcdTop}
            </text>
            <text
              x={10}
              y={19.5}
              fill={isAwsEc2 ? "#fed7aa" : "#10b981"}
              fontSize={5}
              fontWeight={700}
              fontFamily="'DM Mono', monospace"
            >
              {lcdBot ?? ipLabel}
            </text>
            {ports.map((p) => (
              <rect
                key={`pcr-${p.k}`}
                x={p.x}
                y={33}
                width={9.2}
                height={8.2}
                rx={1.2}
                fill="#1e293b"
                stroke={p.activePort ? accent : "#64748b"}
                strokeWidth={0.9}
              />
            ))}
          </>
        }
      />

      <Box
        {...cap}
        r={4}
        top={
          <>
            <rect
              className="ik-detail"
              x={6}
              y={6}
              width={cap.w - 12}
              height={cap.d - 12}
              rx={3}
            />
            {isAwsEc2 ? (
              <g transform={`translate(${cap.w / 2 - 28}, 9)`}>
                <rect
                  x={0}
                  y={0}
                  width={56}
                  height={26}
                  rx={4.5}
                  fill="#f97316"
                  stroke="#1e1b18"
                  strokeWidth={1.3}
                />
                <text
                  x={28}
                  y={16.5}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize={10.5}
                  fontWeight={800}
                  fontFamily="'Space Grotesk', sans-serif"
                >
                  AWS EC2
                </text>
              </g>
            ) : null}
          </>
        }
      />

      <Box {...rightPost} r={1.5} front={<>{holes}</>} />

      <Press
        label={`Inspect ${title} (${ipLabel})`}
        onPress={() => onPress?.()}
        data-hot={Boolean(highlightTone)}
      >
        <g>
          <Box
            {...key}
            r={4.5}
            top={
              <>
                <text
                  className="ik-label fw-key"
                  x={5.5}
                  y={14}
                  style={{ fontSize: "6px" }}
                >
                  {isAwsEc2 ? "EC2" : "HOST"}
                </text>
                <circle
                  cx={key.w - 7}
                  cy={key.d / 2}
                  r={2.8}
                  fill={accent}
                  stroke="#1e1b18"
                  strokeWidth={1}
                />
              </>
            }
          />
        </g>
      </Press>

      {renderRoleBadge(sx, sy - 104, roleBadge, highlightTone)}
    </g>
  );
}

/* ============================================================================
   5. REAL 3D ISOMETRIC SMARTPHONE ON WIRELESS DOCK (Exact Lesson 2 Architecture)
   ============================================================================ */
export function RealPhoneStation({
  sx,
  sy,
  title,
  ipLabel,
  highlightTone = null,
  roleBadge,
  onPress,
}: BaseStationProps) {
  const [isoCx, isoCy] = isoFromScreen(sx, sy);
  const bx = isoCx - 88;
  const by = isoCy - 71;

  const base = { x: bx, y: by, z: 0, w: 176, d: 142, h: 8 };
  const dock = { x: bx + 26, y: by + 16, z: base.h, w: 118, d: 70, h: 4 };
  const body = { x: bx + 34, y: by + 20, z: dock.z + dock.h, w: 102, d: 60, h: 7.5 };
  const key = { x: bx + 116, y: by + 98, z: base.h, w: 46, d: 24, h: 5.5 };
  const accent = highlightTone ? TONE_MAP[highlightTone].chip : "#10b981";

  return (
    <g
      style={onPress ? { cursor: "pointer" } : undefined}
      onClick={onPress}
    >
      {renderFloorHighlight(sx, sy, 104, 48, highlightTone)}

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
                key={`phb-${cx}-${cy}`}
                className="ik-fill"
                cx={cx}
                cy={cy}
                r={1.6}
              />
            ))}
            <path className="ik-detail" d={`M 12 91 h ${base.w - 24}`} />
            <BasePlaque
              x={14}
              y={94}
              w={96}
              title={title}
              ipLabel={ipLabel}
              tone={highlightTone}
            />
          </>
        }
      />

      <Box
        {...dock}
        r={8}
        top={
          <rect
            className="ik-detail"
            x={5}
            y={5}
            width={dock.w - 10}
            height={dock.d - 10}
            rx={5}
          />
        }
      />

      <Box
        {...body}
        r={9}
        className="router-silver-top"
        top={
          <>
            <rect
              x={2}
              y={2}
              width={body.w - 4}
              height={body.d - 4}
              rx={7}
              fill="#ffffff"
              stroke="#52525b"
              strokeWidth={1}
            />
            <rect
              x={7}
              y={body.d / 2 - 6}
              width={2.2}
              height={12}
              rx={1.1}
              fill="#27272a"
            />
            <circle cx={8.1} cy={body.d / 2 - 10} r={1.3} fill="#18181b" />
            <circle
              cx={body.w - 9}
              cy={body.d / 2}
              r={4.2}
              fill="#f4f4f5"
              stroke="#52525b"
              strokeWidth={1.1}
            />
            <rect
              x={14}
              y={6}
              width={69}
              height={48}
              rx={3.5}
              fill="#111827"
              stroke="#1e293b"
              strokeWidth={1}
            />
            <circle cx={20} cy={12} r={2} fill={accent} />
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
            {[
              [22, 22, "#38bdf8"],
              [37, 22, "#34d399"],
              [52, 22, "#f472b6"],
              [67, 22, "#fbbf24"],
              [22, 36, "#a78bfa"],
              [37, 36, "#60a5fa"],
              [52, 36, "#fb7185"],
              [67, 36, "#2dd4bf"],
            ].map(([ax, ay, fill], i) => (
              <rect
                key={`app-${i}`}
                x={Number(ax)}
                y={Number(ay)}
                width={9}
                height={9}
                rx={2.2}
                fill={String(fill)}
              />
            ))}
          </>
        }
      />

      <Press
        label={`Inspect ${title} (${ipLabel})`}
        onPress={() => onPress?.()}
        data-hot={Boolean(highlightTone)}
      >
        <g>
          <Box
            {...key}
            r={4.5}
            top={
              <>
                <text
                  className="ik-label fw-key"
                  x={5}
                  y={14}
                  style={{ fontSize: "6px" }}
                >
                  PHONE
                </text>
                <circle
                  cx={key.w - 6.5}
                  cy={key.d / 2}
                  r={2.8}
                  fill={accent}
                  stroke="#1e1b18"
                  strokeWidth={1}
                />
              </>
            }
          />
        </g>
      </Press>

      {renderRoleBadge(sx, sy - 78, roleBadge, highlightTone)}
    </g>
  );
}

/* ============================================================================
   6. REAL 3D NETWORK PRINTER / CHECKOUT TILL (Exact Lesson 2 Hardware)
   ============================================================================ */
export function RealPrinterStation({
  sx,
  sy,
  title,
  ipLabel,
  highlightTone = null,
  roleBadge,
  onPress,
}: BaseStationProps) {
  const [isoCx, isoCy] = isoFromScreen(sx, sy);
  const px = isoCx - 92;
  const py = isoCy - 83;

  const base = { x: px, y: py, z: 0, w: 184, d: 166, h: 8 };
  const drawer = { x: px + 8, y: py + 26, z: base.h, w: 96, d: 78, h: 20 };
  const neck = { x: px + 46, y: py + 30, z: drawer.z + drawer.h, w: 20, d: 8, h: 10 };
  const display = { x: px + 18, y: py + 28, z: neck.z + neck.h, w: 76, d: 12, h: 32 };
  const keybed = { x: px + 12, y: py + 46, z: drawer.z + drawer.h, w: 88, d: 48, h: 6 };
  const keyDim = { w: 11, d: 9, h: 3 };
  const labels = [
    ["7", "8", "9", "−"],
    ["4", "5", "6", "+"],
    ["1", "2", "3", "0"],
  ] as const;
  const keys = labels.flatMap((row, r) =>
    row.map((label, c) => ({
      label,
      x: keybed.x + 6 + c * 13,
      y: keybed.y + 7 + r * 12,
      z: keybed.z + keybed.h,
      ...keyDim,
    })),
  );
  const totalKey = {
    x: keybed.x + 60,
    y: keybed.y + 7,
    z: keybed.z + keybed.h,
    w: 23,
    d: 33,
    h: 5,
  };
  const jack = { x: drawer.x + drawer.w, y: py + 82, z: 13, w: 3, d: 6, h: 6 };
  const printer = { x: px + 122, y: py + 18, z: base.h, w: 48, d: 54, h: 22 };
  const lid = { x: px + 125, y: py + 21, z: printer.z + printer.h, w: 42, d: 30, h: 6 };
  const slot = { x: 8, y: 36.5, w: 32, d: 2.5 };
  const paper = { x: printer.x + 10, y: printer.y + slot.y + slot.d / 2, z: printer.z + printer.h, w: 28 };
  const cable = curve(
    [jack.x + jack.w, jack.y + 3, jack.z + 3],
    [jack.x + 14, jack.y + 3, jack.z - 1],
    [px + 126, py + 80, base.h + 0.6],
    [px + 134, py + 52, base.h + 0.6],
    32,
  );
  const accent = highlightTone ? TONE_MAP[highlightTone].chip : "#10b981";
  const paperH = 38;
  const torn = `M0 0V${-paperH + 1.2}${"l1.75 -1.2l1.75 1.2".repeat(Math.round(paper.w / 3.5))}V0Z`;

  return (
    <g style={onPress ? { cursor: "pointer" } : undefined} onClick={onPress}>
      {renderFloorHighlight(sx, sy, 114, 56, highlightTone)}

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
                key={`pb-${cx}-${cy}`}
                className="ik-fill"
                cx={cx}
                cy={cy}
                r={1.7}
              />
            ))}
            <path className="ik-detail" d={`M 12 110 h ${base.w - 24}`} />
            <BasePlaque
              x={14}
              y={114}
              w={112}
              title={title}
              ipLabel={ipLabel}
              tone={highlightTone}
            />
          </>
        }
      />

      <Box
        {...drawer}
        r={8}
        front={
          <>
            <path className="ik-detail" d={`M10 10h${drawer.w - 20}`} />
            <rect
              className="ik-well"
              x={drawer.w / 2 - 12}
              y={12}
              width={24}
              height={4}
              rx={2}
            />
            <circle cx={drawer.w - 11} cy={14} r={1.8} fill={accent} />
          </>
        }
      />

      <Box {...neck} r={2.5} />
      <Box
        {...display}
        r={6}
        front={
          <>
            <rect
              className="ik-screen"
              x={4}
              y={4}
              width={display.w - 8}
              height={display.h - 8}
              rx={3}
            />
            <text
              className="ik-screen-text ik-dim"
              x={8}
              y={12}
              fontSize={4.8}
              fontWeight={700}
            >
              PRINTER LAN
            </text>
            <text
              className="ik-screen-text"
              x={display.w - 8}
              y={23}
              fontSize={8.2}
              fontWeight={800}
              textAnchor="end"
            >
              OK /24
            </text>
          </>
        }
      />

      <Box {...keybed} r={5} />
      {keys.map((k, i) => (
        <Box
          key={`pk-${i}`}
          x={k.x}
          y={k.y}
          z={k.z}
          w={k.w}
          d={k.d}
          h={k.h}
          r={1.5}
          top={
            <text className="ik-label" x={k.w / 2} y={7.2}>
              {k.label}
            </text>
          }
        />
      ))}

      <Press
        label={`Inspect ${title} (${ipLabel})`}
        onPress={() => onPress?.()}
        data-hot={Boolean(highlightTone)}
      >
        <g>
          <Box
            {...totalKey}
            r={3}
            top={
              <text className="ik-label" x={totalKey.w / 2} y={20}>
                PRINT
              </text>
            }
          />
        </g>
      </Press>

      <Box {...jack} r={1} />
      <path
        className="ik-stroke"
        d={`M${cable.map((p) => project(...p).map((n) => n.toFixed(1)).join(",")).join("L")}`}
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />

      <Box
        {...printer}
        r={6}
        top={
          <rect
            className="ik-well"
            x={slot.x}
            y={slot.y}
            width={slot.w}
            height={slot.d}
            rx={1.2}
          />
        }
        front={
          <>
            <circle cx={7} cy={7} r={2.2} fill={accent} />
            <text className="ik-label ct-tag" x={13.4} y={16.5}>
              FEED
            </text>
          </>
        }
      />
      <Box
        {...lid}
        r={8}
        top={<path className="ik-detail" d={`M6 ${lid.d - 6}h${lid.w - 12}`} />}
      />

      <g transform={front(paper.x, paper.y, paper.z)}>
        <path className="ik-face" d={torn} />
        <path className="ik-detail" d={`M3 -24h16 M3 -18h20 M3 -12h14`} />
      </g>

      {renderRoleBadge(sx, sy - 94, roleBadge, highlightTone)}
    </g>
  );
}

/* ============================================================================
   7. SIGNATURE GLOBE "IP = x.x.x.x /24" PILL (Matches Reference Mockups!)
   ============================================================================ */
interface IpCidrPillProps {
  sx: number;
  sy: number;
  ip: string;
  cidr?: string;
  role?: "src" | "dst" | null;
  onClick?: () => void;
}

export function IpCidrPill({
  sx,
  sy,
  ip,
  cidr = "/24",
  role = null,
  onClick,
}: IpCidrPillProps) {
  const ipText = `IP = ${ip}`;
  const pillW = Math.max(150, Math.round((ipText.length + cidr.length) * 6.9 + 34));
  const pillH = 26;
  const fill =
    role === "src" ? "#fee2e2" : role === "dst" ? "#d1fae5" : "#f6ebd1";
  const stroke =
    role === "src" ? "#dc2626" : role === "dst" ? "#059669" : "#1e1b18";

  return (
    <g
      transform={`translate(${sx}, ${sy})`}
      style={onClick ? { cursor: "pointer" } : undefined}
      onClick={onClick}
    >
      <rect
        x={-pillW / 2 + 1.5}
        y={-pillH / 2 + 2.2}
        width={pillW}
        height={pillH}
        rx={pillH / 2}
        fill="#1e1b18"
        opacity={0.14}
      />
      <rect
        x={-pillW / 2}
        y={-pillH / 2}
        width={pillW}
        height={pillH}
        rx={pillH / 2}
        fill={fill}
        stroke={stroke}
        strokeWidth={role ? 2 : 1.5}
      />
      {/* Crisp Globe Icon on Left */}
      <g transform={`translate(${-pillW / 2 + 15}, 0)`}>
        <circle
          cx={0}
          cy={0}
          r={6.8}
          fill="#ffffff"
          stroke="#1e1b18"
          strokeWidth={1.2}
        />
        <ellipse
          cx={0}
          cy={0}
          rx={3.2}
          ry={6.8}
          fill="none"
          stroke="#1e1b18"
          strokeWidth={1}
        />
        <line
          x1={-6.8}
          y1={0}
          x2={6.8}
          y2={0}
          stroke="#1e1b18"
          strokeWidth={1}
        />
      </g>
      <text
        x={-pillW / 2 + 26}
        y={4}
        fill="#111111"
        fontSize={11.5}
        fontWeight={800}
        fontFamily="'DM Mono', monospace"
      >
        {ipText}
        <tspan fill="#dc2626">{cidr}</tspan>
      </text>
    </g>
  );
}
