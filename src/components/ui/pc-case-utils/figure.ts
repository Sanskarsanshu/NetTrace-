import {
  createElement,
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
} from "react";
import type { MountedEntity } from "./entity";

export type FigureSpec<P> = {
  id: string;
  label: string;
  rest: string;
  range: [number, number, number];
  focusable?: boolean;
  defaults: P;
  mount: (
    el: HTMLElement,
    props: P,
    onActivate?: (part: string, msg?: string) => void,
  ) => MountedEntity<P>;
};

export type FigureComponentProps<P> = P & {
  onActivate?: (part: string, msg?: string) => void;
  style?: CSSProperties;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, keyof P | "onActivate">;

export function createFigure<P extends Record<string, unknown>>(
  displayName: string,
  spec: FigureSpec<P>,
) {
  function FigureComponent(props: FigureComponentProps<P>) {
    const { onActivate, style, className, ...rest } = props;
    const hostRef = useRef<HTMLDivElement | null>(null);
    const mountedRef = useRef<MountedEntity<P> | null>(null);

    const mergedProps = { ...spec.defaults, ...(rest as unknown as P) };

    useEffect(() => {
      if (!hostRef.current) return;
      const m = spec.mount(hostRef.current, mergedProps, onActivate);
      mountedRef.current = m;
      return () => {
        m.destroy();
        mountedRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      mountedRef.current?.update(mergedProps);
    });

    return createElement("div", {
      ref: hostRef,
      role: "img",
      "aria-label": spec.label,
      className,
      style: { aspectRatio: "1 / 1.05", width: "100%", ...style },
    });
  }

  FigureComponent.displayName = displayName;
  return FigureComponent;
}
