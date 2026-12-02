import React, {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

export type ViewBoxTuple = [number, number, number, number];

export function parseViewBoxString(vb: string): ViewBoxTuple {
  const nums = vb.split(/\s+/).map(Number);
  return [nums[0] || 0, nums[1] || 0, nums[2] || 800, nums[3] || 400];
}

/**
 * Shared SVG Isometric Background Grid Floor matching Module 02 (The OSI Model: All 7 Layers).
 * Uses the exact same 28x14 isometric diamond pattern (`var(--grid-line)`),
 * radial vignette fade mask centered on the active scene, and pans/zooms smoothly
 * with the SVG viewBox across all past, current, and future lessons.
 */
export function IsoGridBackground({ viewBox }: { viewBox?: string }) {
  const uid = useId().replace(/:/g, "");
  const [vx, vy, vw, vh] = viewBox
    ? parseViewBoxString(viewBox)
    : [-460, -270, 920, 540];
  const cx = vx + vw / 2;
  const cy = vy + vh / 2;
  const radius = Math.max(vw, vh) * 0.56;

  return React.createElement(
    "g",
    { className: "shared-iso-grid-layer", pointerEvents: "none" },
    React.createElement(
      "defs",
      null,
      React.createElement(
        "pattern",
        {
          id: `iso-grid-pat-${uid}`,
          patternUnits: "userSpaceOnUse",
          x: 0,
          y: -7,
          width: 28,
          height: 14,
        },
        React.createElement("path", {
          d: "M0 7 L14 0 L28 7 L14 14 Z",
          fill: "none",
          stroke: "var(--grid-line)",
          strokeWidth: 0.8,
        }),
      ),
      React.createElement(
        "radialGradient",
        {
          id: `iso-grid-fade-${uid}`,
          gradientUnits: "userSpaceOnUse",
          cx,
          cy,
          r: radius,
        },
        React.createElement("stop", {
          offset: "0",
          stopColor: "#ffffff",
          stopOpacity: 1,
        }),
        React.createElement("stop", {
          offset: "0.45",
          stopColor: "#ffffff",
          stopOpacity: 0.92,
        }),
        React.createElement("stop", {
          offset: "0.78",
          stopColor: "#ffffff",
          stopOpacity: 0.35,
        }),
        React.createElement("stop", {
          offset: "1",
          stopColor: "#ffffff",
          stopOpacity: 0,
        }),
      ),
      React.createElement(
        "mask",
        {
          id: `iso-grid-mask-${uid}`,
          maskUnits: "userSpaceOnUse",
          x: -8000,
          y: -8000,
          width: 16000,
          height: 16000,
        },
        React.createElement("rect", {
          x: -8000,
          y: -8000,
          width: 16000,
          height: 16000,
          fill: `url(#iso-grid-fade-${uid})`,
        }),
      ),
    ),
    React.createElement("rect", {
      x: -8000,
      y: -8000,
      width: 16000,
      height: 16000,
      fill: `url(#iso-grid-pat-${uid})`,
      mask: `url(#iso-grid-mask-${uid})`,
    }),
  );
}

export interface InteractiveCameraResult {
  /** Final viewBox string combining stage animation + user interactive pan & zoom */
  viewBox: string;
  /** Attach to the outer stage wrapper div */
  containerRef: React.RefObject<HTMLDivElement | null>;
  /** True while user is actively holding left mouse button (or touch) and dragging */
  isDragging: boolean;
  /** True when user has panned or zoomed away from the default stage framing */
  isTransformed: boolean;
  /** Current zoom multiplier (e.g. 1.0 = 100%) */
  zoom: number;
  zoomIn: () => void;
  zoomOut: () => void;
  resetCamera: () => void;
  handlers: {
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => void;
    onDoubleClick: (e: React.MouseEvent<HTMLDivElement>) => void;
  };
}

const MIN_ZOOM = 0.48;
const MAX_ZOOM = 3.25;
const DRAG_THRESHOLD_PX = 2.5;

export function useInteractiveSvgCamera(
  targetStageViewBox: string,
  options?: {
    transitionDurationMs?: number;
    transitionDelayMs?: number;
  },
): InteractiveCameraResult {
  const durationMs = options?.transitionDurationMs ?? 900;
  const delayMs = options?.transitionDelayMs ?? 0;

  const containerRef = useRef<HTMLDivElement | null>(null);

  // Animated base viewBox for the current stage
  const baseVbRef = useRef<ViewBoxTuple>(
    parseViewBoxString(targetStageViewBox),
  );

  // User interactive pan (in SVG viewBox units) and zoom multiplier
  const panRef = useRef<[number, number]>([0, 0]);
  const targetPanRef = useRef<[number, number]>([0, 0]);
  const zoomRef = useRef<number>(1);
  const targetZoomRef = useRef<number>(1);

  const [viewBox, setViewBox] = useState<string>(targetStageViewBox);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isTransformed, setIsTransformed] = useState<boolean>(false);
  const [zoomState, setZoomState] = useState<number>(1);

  const dragSessionRef = useRef<{
    active: boolean;
    moved: boolean;
    pointerId: number;
    pointerType: string;
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);

  const stopDragSession = useCallback(() => {
    dragSessionRef.current = null;
    setIsDragging(false);
  }, []);

  const computeEffectiveViewBox = useCallback((): string => {
    const [bx, by, bw, bh] = baseVbRef.current;
    const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomRef.current));
    const [px, py] = panRef.current;

    const w = bw / z;
    const h = bh / z;
    const cx = bx + bw / 2 - px;
    const cy = by + bh / 2 - py;

    return `${(cx - w / 2).toFixed(2)} ${(cy - h / 2).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`;
  }, []);

  const syncTransformFlags = useCallback(() => {
    const z = targetZoomRef.current;
    const [px, py] = targetPanRef.current;
    const transformed =
      Math.abs(z - 1) > 0.015 || Math.abs(px) > 3 || Math.abs(py) > 3;
    setIsTransformed(transformed);
    setZoomState(Number(z.toFixed(2)));
    const fitBtn = document.getElementById("btn-fit");
    if (fitBtn) {
      fitBtn.hidden = !transformed;
    }
  }, []);

  // 1. When targetStageViewBox changes (Next/Back clicked), smoothly interpolate base viewBox
  useEffect(() => {
    const fromBase: ViewBoxTuple = [...baseVbRef.current];
    const toBase: ViewBoxTuple = parseViewBoxString(targetStageViewBox);
    const fromPan: [number, number] = [...panRef.current];
    const fromZoom = zoomRef.current;

    targetPanRef.current = [0, 0];
    targetZoomRef.current = 1;
    syncTransformFlags();

    const t0 = performance.now() + delayMs;
    let raf = 0;

    const easeInOutCubic = (x: number) =>
      x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

    const stepFrame = (now: number) => {
      if (now < t0) {
        raf = window.requestAnimationFrame(stepFrame);
        return;
      }
      const p = Math.min(1, (now - t0) / durationMs);
      const e = easeInOutCubic(p);

      baseVbRef.current = [
        fromBase[0] + (toBase[0] - fromBase[0]) * e,
        fromBase[1] + (toBase[1] - fromBase[1]) * e,
        fromBase[2] + (toBase[2] - fromBase[2]) * e,
        fromBase[3] + (toBase[3] - fromBase[3]) * e,
      ];

      if (!dragSessionRef.current?.active) {
        panRef.current = [fromPan[0] * (1 - e), fromPan[1] * (1 - e)];
        zoomRef.current = fromZoom + (1 - fromZoom) * e;
      }

      setViewBox(computeEffectiveViewBox());
      if (p < 1) {
        raf = window.requestAnimationFrame(stepFrame);
      }
    };

    raf = window.requestAnimationFrame(stepFrame);
    return () => window.cancelAnimationFrame(raf);
  }, [
    targetStageViewBox,
    durationMs,
    delayMs,
    computeEffectiveViewBox,
    syncTransformFlags,
  ]);

  // 2. Smooth 60/120fps damper loop for wheel zoom, button zoom, and Fit reset
  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;

      if (!dragSessionRef.current?.active) {
        const dz = targetZoomRef.current - zoomRef.current;
        const dpx = targetPanRef.current[0] - panRef.current[0];
        const dpy = targetPanRef.current[1] - panRef.current[1];

        if (
          Math.abs(dz) > 0.0008 ||
          Math.abs(dpx) > 0.08 ||
          Math.abs(dpy) > 0.08
        ) {
          const k = 1 - Math.exp(-dt * 0.016);
          zoomRef.current += dz * k;
          panRef.current = [
            panRef.current[0] + dpx * k,
            panRef.current[1] + dpy * k,
          ];
          setViewBox(computeEffectiveViewBox());
        } else if (
          zoomRef.current !== targetZoomRef.current ||
          panRef.current[0] !== targetPanRef.current[0] ||
          panRef.current[1] !== targetPanRef.current[1]
        ) {
          zoomRef.current = targetZoomRef.current;
          panRef.current = [...targetPanRef.current];
          setViewBox(computeEffectiveViewBox());
        }
      }

      raf = window.requestAnimationFrame(loop);
    };

    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [computeEffectiveViewBox]);

  // 3. Global window pointermove + pointerup/mouseup listeners:
  //    By tracking pointermove on `window` in capture phase, child SVG elements or parent
  //    containers can NEVER block or swallow the drag, and releasing the left mouse button
  //    immediately stops movement!
  useEffect(() => {
    const onWindowPointerMove = (e: PointerEvent) => {
      const session = dragSessionRef.current;
      if (!session || !session.active || e.pointerId !== session.pointerId) {
        return;
      }

      // If mouse left button is no longer held down, stop immediately
      if (e.pointerType === "mouse" && (e.buttons & 1) === 0) {
        stopDragSession();
        return;
      }

      const dxPx = e.clientX - session.startX;
      const dyPx = e.clientY - session.startY;

      if (!session.moved) {
        if (Math.hypot(dxPx, dyPx) < DRAG_THRESHOLD_PX) return;
        session.moved = true;
        setIsDragging(true);
      }

      const el = containerRef.current;
      const svgEl = el?.querySelector("svg");
      const rect = (svgEl || el)?.getBoundingClientRect();
      const widthPx = rect?.width || 800;
      const heightPx = rect?.height || 420;

      const [, , bw, bh] = baseVbRef.current;
      const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomRef.current));
      const curVbW = bw / z;
      const curVbH = bh / z;

      const deltaSvgX = (dxPx / widthPx) * curVbW;
      const deltaSvgY = (dyPx / heightPx) * curVbH;

      const nextPan: [number, number] = [
        session.startPanX + deltaSvgX,
        session.startPanY + deltaSvgY,
      ];

      panRef.current = nextPan;
      targetPanRef.current = nextPan;
      setViewBox(computeEffectiveViewBox());
      syncTransformFlags();
    };

    const onWindowRelease = () => {
      if (dragSessionRef.current) {
        stopDragSession();
      }
    };

    window.addEventListener("pointermove", onWindowPointerMove, true);
    window.addEventListener("pointerup", onWindowRelease, true);
    window.addEventListener("pointercancel", onWindowRelease, true);
    window.addEventListener("mouseup", onWindowRelease, true);
    window.addEventListener("blur", onWindowRelease);

    return () => {
      window.removeEventListener("pointermove", onWindowPointerMove, true);
      window.removeEventListener("pointerup", onWindowRelease, true);
      window.removeEventListener("pointercancel", onWindowRelease, true);
      window.removeEventListener("mouseup", onWindowRelease, true);
      window.removeEventListener("blur", onWindowRelease);
    };
  }, [computeEffectiveViewBox, stopDragSession, syncTransformFlags]);

  // 4. Zoom towards a focal point (normalized 0..1 inside the SVG viewport)
  const zoomByAt = useCallback(
    (factor: number, normX = 0.5, normY = 0.5) => {
      const oldZ = targetZoomRef.current;
      const newZ = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, oldZ * factor));
      if (Math.abs(newZ - oldZ) < 0.0001) return;

      const [, , bw, bh] = baseVbRef.current;
      const oldW = bw / oldZ;
      const oldH = bh / oldZ;
      const newW = bw / newZ;
      const newH = bh / newZ;

      const offsetX = (normX - 0.5) * (oldW - newW);
      const offsetY = (normY - 0.5) * (oldH - newH);

      targetPanRef.current = [
        targetPanRef.current[0] - offsetX,
        targetPanRef.current[1] - offsetY,
      ];
      targetZoomRef.current = newZ;
      syncTransformFlags();
    },
    [syncTransformFlags],
  );

  const zoomIn = useCallback(() => {
    zoomByAt(1.26, 0.5, 0.5);
  }, [zoomByAt]);

  const zoomOut = useCallback(() => {
    zoomByAt(1 / 1.26, 0.5, 0.5);
  }, [zoomByAt]);

  const resetCamera = useCallback(() => {
    targetZoomRef.current = 1;
    targetPanRef.current = [0, 0];
    syncTransformFlags();
  }, [syncTransformFlags]);

  // 5. Native non-passive wheel listener for cursor-centered wheel/trackpad zoom
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement)?.closest(".ipv4-conv-card, .stage-screen-card")) return;
      e.preventDefault();

      const svgEl = el.querySelector("svg");
      const rect = (svgEl || el).getBoundingClientRect();
      const normX = rect.width
        ? Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
        : 0.5;
      const normY = rect.height
        ? Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
        : 0.5;

      const factor = e.deltaY < 0 ? 1.14 : 0.88;
      zoomByAt(factor, normX, normY);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomByAt]);

  // 6. Listen to global toolbar / keyboard camera events ('nettrace:camera')
  useEffect(() => {
    const onCameraCmd = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail === "zoom-in") zoomIn();
      else if (detail === "zoom-out") zoomOut();
      else if (detail === "reset") resetCamera();
    };
    window.addEventListener("nettrace:camera", onCameraCmd);
    return () => window.removeEventListener("nettrace:camera", onCameraCmd);
  }, [zoomIn, zoomOut, resetCamera]);

  // 7. Pointer Down Handler: begins a drag session when holding left mouse button (or touch finger)
  const onPointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) {
      return;
    }
    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        ".ipv4-conv-card, .ipv4-conv-collapsed, .stage-screen-card, button, input, a, .ik-credit",
      )
    ) {
      return;
    }

    dragSessionRef.current = {
      active: true,
      moved: false,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      startPanX: panRef.current[0],
      startPanY: panRef.current[1],
    };
  }, []);

  const onDoubleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          ".ipv4-conv-card, .ipv4-conv-collapsed, .stage-screen-card, button, input, a, .ik-press",
        )
      ) {
        return;
      }
      if (targetZoomRef.current > 1.35) {
        resetCamera();
      } else {
        const el = containerRef.current;
        const svgEl = el?.querySelector("svg");
        const rect = (svgEl || el)?.getBoundingClientRect();
        const normX = rect?.width
          ? Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
          : 0.5;
        const normY = rect?.height
          ? Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
          : 0.5;
        zoomByAt(1.35, normX, normY);
      }
    },
    [resetCamera, zoomByAt],
  );

  return {
    viewBox,
    containerRef,
    isDragging,
    isTransformed,
    zoom: zoomState,
    zoomIn,
    zoomOut,
    resetCamera,
    handlers: {
      onPointerDown,
      onDoubleClick,
    },
  };
}
