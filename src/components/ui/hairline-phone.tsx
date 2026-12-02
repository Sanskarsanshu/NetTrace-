"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ForwardRefExoticComponent,
  type RefAttributes,
} from "react";
import {
  create,
  type Figure,
  type HairlineOptions,
} from "@/components/ui/hairline-phone-utils/mount";
import { mount as phoneEngine } from "@/components/ui/hairline-phone-utils/phone-engine";

/**
 * @lucasmarkes/hairline/react — Phone, extracted as a standalone component.
 */

export type HairlineProps = HairlineOptions &
  Omit<ComponentPropsWithoutRef<"div">, "children" | keyof HairlineOptions>;
type HairlineComponent = ForwardRefExoticComponent<
  HairlineProps & RefAttributes<HTMLDivElement>
>;

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

function make(
  name: string,
  mount: (el: HTMLElement, options?: HairlineOptions) => Figure,
): HairlineComponent {
  const Component = forwardRef<HTMLDivElement, HairlineProps>(
    function Hairline(props, ref) {
      const { intensity, theme, label, onRead, play, style, ...attrs } = props;
      const named = label ?? props["aria-label"];

      const el = useRef<HTMLDivElement | null>(null);
      const figure = useRef<Figure | null>(null);
      const read = useRef(onRead);
      const set = useCallback(
        (node: HTMLDivElement | null) => {
          el.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        },
        [ref],
      );

      useIsoLayoutEffect(() => {
        read.current = onRead;
      });

      useIsoLayoutEffect(() => {
        const f = mount(el.current!, {
          intensity,
          theme,
          label: named,
          play,
          onRead: (text) => read.current?.(text),
        });
        figure.current = f;
        return () => {
          f.destroy();
          figure.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, []);

      useIsoLayoutEffect(() => {
        figure.current?.update({ intensity, theme, label: named, play });
      }, [intensity, theme, named, play]);

      return (
        <div {...attrs} ref={set} style={{ aspectRatio: "5 / 4", ...style }} />
      );
    },
  );
  Component.displayName = name;
  return Component;
}

/** A phone in layers: glass, board, battery, shell. Moving across opens the gap; moving down picks a layer. `intensity` opens the layers further. */
function phone(el: HTMLElement, options?: HairlineOptions): Figure {
  return create(
    {
      id: "phone",
      label:
        "A phone in layers: glass, board, battery, shell. Moving across opens the gap; moving down picks a layer.",
      rest: "rest",
      engine: phoneEngine,
    },
    el,
    options,
  );
}

export const Phone = make("Phone", phone);

export default Phone;
