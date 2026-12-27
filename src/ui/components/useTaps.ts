import { useRef } from "react";
import type { SlotId } from "../../pattern/design";
import type { Look } from "../model/look";

/** How far a finger may stray and still have tapped, in pixels. */
export const stray = 8;

/**
 * A wool picked by tapping the jumper where it is: the handlers for whatever
 * the stage is in. A finger that moves is turning the jumper, and one of two
 * is zooming it, which is the stage's own business.
 *
 * What is tapped is a fingertip's worth, not a point, and a stitch may be a
 * few pixels across: so the wool is the one most of the places about the
 * middle of it are in.
 */
export const useTaps = (look: Look | undefined, onPick: ((slot: SlotId) => void) | undefined) => {
  const down = useRef<{ id: number; x: number; y: number }>();
  if (!look || !onPick) return {};
  return {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      const own = !(event.target as Element).closest("button");
      down.current = event.isPrimary && event.button === 0 && own ? { id: event.pointerId, x: event.clientX, y: event.clientY } : undefined;
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      if (down.current && Math.hypot(event.clientX - down.current.x, event.clientY - down.current.y) > stray) down.current = undefined;
    },
    onPointerUp: (event: React.PointerEvent<HTMLElement>) => {
      const tapped = down.current?.id === event.pointerId;
      down.current = undefined;
      if (!tapped) return;
      const { left, top } = event.currentTarget.getBoundingClientRect();
      const met = [[0, 0], [-3, -3], [3, -3], [-3, 3], [3, 3]].flatMap(([x, y]) => look.yarnAt(event.clientX - left + x, event.clientY - top + y) ?? []);
      // The most of them; and of as many, the one nearest the middle.
      const times = (slot: SlotId) => met.filter((one) => one === slot).length;
      const [most] = [...met].sort((a, b) => times(b) - times(a));
      if (most) onPick(most);
    },
    onPointerCancel: () => {
      down.current = undefined;
    },
  };
};
