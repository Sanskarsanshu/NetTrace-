import { projectIso, type Vec3 } from "./iso";
import { isDrawable, type Drawable, type Stroke } from "./scene";

export type EntityContext = {
  value: number;
};

export type Entity<S, P> = {
  view: {
    az: number;
    fit: Vec3[];
    zoom?: number;
  };
  parts: Record<string, string>;
  init: (props: P) => S;
  update: (state: S, props: P) => void;
  step: (state: S, dt: number, ctx: EntityContext) => boolean;
  activate: (state: S, part: string) => string | undefined;
  rest: (state: S) => string;
  draw: (state: S, out: (Drawable | Stroke)[], ctx: EntityContext) => void;
};

export type MountedEntity<P> = {
  update: (props: P) => void;
  destroy: () => void;
};

export function entityMount<S, P>(entity: Entity<S, P>) {
  return function mount(
    host: HTMLElement,
    initialProps: P,
    onActivate?: (part: string, msg?: string) => void,
  ): MountedEntity<P> {
    const state = entity.init(initialProps);
    const ctx: EntityContext = { value: 10 };

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.style.display = "block";
    svg.style.overflow = "visible";
    svg.style.cursor = "pointer";

    // Compute viewBox from entity.view.fit
    const projectedFit = entity.view.fit.map((pt) =>
      projectIso(pt, entity.view.az),
    );
    const xs = projectedFit.map((p) => p[0]);
    const ys = projectedFit.map((p) => p[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const pad = 8;
    svg.setAttribute(
      "viewBox",
      `${(minX - pad).toFixed(1)} ${(minY - pad).toFixed(1)} ${(maxX - minX + pad * 2).toFixed(1)} ${(maxY - minY + pad * 2).toFixed(1)}`,
    );

    host.innerHTML = "";
    host.appendChild(svg);

    let rafId = 0;
    let lastTime = performance.now();

    function renderFrame() {
      const items: (Drawable | Stroke)[] = [];
      entity.draw(state, items, ctx);

      // Depth-sort items by average screen depth + bias
      const scored = items.map((item) => {
        if (isDrawable(item)) {
          const pts = item.mesh.faces.flat();
          const avgZ =
            pts.reduce((acc, p) => acc + p[0] + p[1] + p[2], 0) /
            Math.max(1, pts.length);
          return { item, score: avgZ + (item.bias ?? 0) };
        } else {
          const avgZ =
            item.pts.reduce((acc, p) => acc + p[0] + p[1] + p[2], 0) /
            Math.max(1, item.pts.length);
          return { item, score: avgZ + (item.bias ?? 0) };
        }
      });

      scored.sort((a, b) => a.score - b.score);

      const partsMarkup: string[] = [];

      for (const { item } of scored) {
        if (isDrawable(item)) {
          const partAttr = item.part ? `data-part="${item.part}"` : "";
          const isGlass = item.cls === "glass";
          const isGlow = item.cls === "glow" || item.cls === "solid";
          const isHi = item.cls === "hi";
          const fill = isGlass
            ? "rgba(188, 227, 255, 0.28)"
            : isGlow
              ? "#d946ef"
              : isHi
                ? "#f0abfc"
                : item.shade
                  ? "#27272a"
                  : "#3f3f46";
          const stroke = isGlow || isHi ? "#e879f9" : "#18181b";
          const sw = isGlass ? 1 : 0.85;

          for (const face of item.mesh.faces) {
            const pts2d = face
              .map((p) => {
                const [sx, sy] = projectIso(p, entity.view.az);
                return `${sx.toFixed(2)},${sy.toFixed(2)}`;
              })
              .join(" ");
            partsMarkup.push(
              `<polygon ${partAttr} points="${pts2d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" />`,
            );
          }
        } else {
          const partAttr = item.part ? `data-part="${item.part}"` : "";
          const stroke = item.cls === "hi" ? "#e879f9" : "#a1a1aa";
          const d = item.pts
            .map((p, idx) => {
              const [sx, sy] = projectIso(p, entity.view.az);
              return `${idx === 0 ? "M" : "L"}${sx.toFixed(2)} ${sy.toFixed(2)}`;
            })
            .join(" ");
          partsMarkup.push(
            `<path ${partAttr} d="${d}" fill="none" stroke="${stroke}" stroke-width="0.95" stroke-linecap="round" />`,
          );
        }
      }

      svg.innerHTML = partsMarkup.join("");
    }

    function tick(now: number) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const keepRunning = entity.step(state, dt, ctx);
      renderFrame();
      if (keepRunning) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    }

    function ensureLoop() {
      if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    }

    const onClick = (e: MouseEvent) => {
      const target = (e.target as Element | null)?.closest("[data-part]");
      const part = target?.getAttribute("data-part") || "power";
      const msg = entity.activate(state, part);
      onActivate?.(part, msg);
      ensureLoop();
    };

    svg.addEventListener("click", onClick);
    renderFrame();
    ensureLoop();

    return {
      update(nextProps: P) {
        entity.update(state, nextProps);
        ensureLoop();
      },
      destroy() {
        window.cancelAnimationFrame(rafId);
        svg.removeEventListener("click", onClick);
      },
    };
  };
}
