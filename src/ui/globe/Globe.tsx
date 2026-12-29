import React, { useEffect, useRef } from "react";
import { HEIGHT, WIDTH } from "../../globe/cells";
import { type Turn, rotationOf } from "../../globe/turn";
import { type Drag, along, dragOf, dragged, leant, tipped, wrapped } from "../../globe/turning";
import type { Globe as AnyGlobe } from "../../globe/kinds";
import { type Turning, useLive } from "./useTurning";

/** How far a finger goes before a drag is taken to be across or down, in pixels. */
const decided = 5;
/** What an arrow key turns it by, in degrees, and with Shift. */
const [stride, step] = [5, 1];

/** What there is on a globe to be drawn: its cells, each a number for a colour, and whatever is a point on it and not a cell. */
export interface Drawn {
  cells: Uint8Array;
  wool: [red: number, green: number, blue: number][];
  /** Which way each is, on the globe; how big across, as parts of its radius; and its colour. */
  points?: { dir: readonly [number, number, number]; size: number; hex: string }[];
}

/** Every pixel of the disc: where it is on the drawing, the way it faces, and how light it is and how much of it is on the disc. */
interface Disc {
  px: number;
  at: Int32Array;
  way: Float32Array;
  light: Float32Array;
  cover: Float32Array;
}

const discOf = (px: number, dpr: number): Disc => {
  const at: number[] = [];
  const way: number[] = [];
  const light: number[] = [];
  const cover: number[] = [];
  const r = px / 2 - 1.5 * dpr;
  for (let y = 0; y < px; y++) {
    const up = -(y + 0.5 - px / 2) / r;
    for (let x = 0; x < px; x++) {
      const left = (x + 0.5 - px / 2) / r;
      const q = left * left + up * up;
      if (q > 1) continue;
      const front = Math.sqrt(1 - q);
      at.push(y * px + x);
      // The jumper's own frame, seen from in front: see globe/turn.
      way.push(front, left, up);
      light.push(0.66 + 0.34 * Math.max(0, (-0.45 * left + 0.55 * up + 0.7 * front) / Math.hypot(0.45, 0.55, 0.7)));
      cover.push(Math.min(1, (1 - Math.sqrt(q)) * r * 0.9));
    }
  }
  return { px, at: Int32Array.from(at), way: Float32Array.from(way), light: Float32Array.from(light), cover: Float32Array.from(cover) };
};

/**
 * A globe as it sits in the jumper, seen as the jumper's front is: the dial
 * it is turned by. What is in the middle of it is in the middle of the front,
 * and it is in the wool the jumper is in.
 *
 * Dragged across, it spins about its poles; up or down, it tips; and two
 * fingers twist it (see globe/turning). The arrow keys spin and tip it, the
 * way they point. On it are the round the jumper divides at,
 * level with the underarms, and a dot at the middle of the front.
 */
const Globe = <G extends AnyGlobe>({ turning, drawn, dark = false, label, className }: {
  turning: Turning<G>;
  /** What is on it. The same one, for as long as it would draw the same: it is drawn again when this is another. */
  drawn: (globe: G) => Drawn;
  /** Dark all over, so that what is marked on it wants to be light. */
  dark?: boolean;
  label: string;
  className?: string;
}) => {
  const globe = useLive(turning);
  const canvas = useRef<HTMLCanvasElement>(null);
  const disc = useRef<Disc>();

  useEffect(() => {
    const el = canvas.current;
    if (!el || typeof ImageData === "undefined") return;
    const draw = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const px = Math.round(el.clientWidth * dpr);
      const g = px > 0 ? el.getContext("2d") : null;
      if (!g) return;
      if (disc.current?.px !== px) disc.current = discOf(px, dpr);
      if (el.width !== px) el.width = el.height = px;
      const { at, way, light, cover } = disc.current;
      const { cells, wool, points = [] } = drawn(globe);
      const m = rotationOf(globe);
      const image = g.createImageData(px, px);
      for (let i = 0; i < at.length; i++) {
        const [x, y, z] = [way[i * 3], way[i * 3 + 1], way[i * 3 + 2]];
        const north = Math.asin(Math.max(-1, Math.min(1, m[6] * x + m[7] * y + m[8] * z)));
        const east = Math.atan2(m[3] * x + m[4] * y + m[5] * z, m[0] * x + m[1] * y + m[2] * z);
        const row = Math.min(HEIGHT - 1, Math.floor((Math.PI / 2 - north) * (HEIGHT / Math.PI)));
        const column = Math.floor((east + Math.PI) * (WIDTH / (2 * Math.PI))) % WIDTH;
        const [red, green, blue] = wool[cells[row * WIDTH + column]];
        const o = at[i] * 4;
        image.data[o] = red * light[i];
        image.data[o + 1] = green * light[i];
        image.data[o + 2] = blue * light[i];
        image.data[o + 3] = 255 * cover[i];
      }
      g.putImageData(image, 0, 0);

      const middle = px / 2;
      const r = px / 2 - 1.5 * dpr;
      // Points, those on the side that is seen: each back from the globe to the jumper's own frame.
      for (const { dir: [x, y, z], size, hex } of points) {
        if (m[0] * x + m[3] * y + m[6] * z <= 0.05) continue;
        g.fillStyle = hex;
        g.beginPath();
        g.arc(middle + (m[1] * x + m[4] * y + m[7] * z) * r, middle - (m[2] * x + m[5] * y + m[8] * z) * r, (size / 2) * r, 0, 2 * Math.PI);
        g.fill();
      }
      g.lineWidth = 1.25 * dpr;
      g.strokeStyle = dark ? "rgb(243 241 239 / 0.6)" : "rgb(31 29 27 / 0.7)";
      g.setLineDash([4 * dpr, 3 * dpr]);
      g.beginPath();
      g.moveTo(middle - r, middle);
      g.lineTo(middle + r, middle);
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = "#bb2c43";
      g.strokeStyle = "#f3f1ef";
      g.lineWidth = 1.5 * dpr;
      g.beginPath();
      g.arc(middle, middle, 4 * dpr, 0, 2 * Math.PI);
      g.fill();
      g.stroke();
    };
    draw();
    if (typeof ResizeObserver === "undefined") return;
    let width = el.clientWidth;
    const watch = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      draw();
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [globe, drawn, dark]);

  /** The fingers on it, where each is; and what one is doing, once it is known. */
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const doing = useRef<Drag>();
  /** Where the finger began, and how far it has gone since. */
  const begun = useRef({ x: 0, y: 0 });
  const travelled = useRef({ x: 0, y: 0 });

  const turnBy = (change: (turn: Turn) => Turn) => {
    const now = turning.now();
    turning.turn({ ...now, ...change(now) });
  };
  const begin = (at: { x: number; y: number }) => {
    doing.current = undefined;
    begun.current = at;
    travelled.current = { x: 0, y: 0 };
  };

  const onDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    if (fingers.current.size === 0) turning.hold(true);
    const at = { x: event.clientX, y: event.clientY };
    fingers.current.set(event.pointerId, at);
    begin(at);
  };
  const onUp = (event: React.PointerEvent) => {
    if (!fingers.current.delete(event.pointerId)) return;
    // The finger left on it begins again: what it was doing with the other is over.
    const [left] = fingers.current.values();
    if (left) begin(left);
    else turning.hold(false);
  };
  // Gone from under the finger, it is let go.
  useEffect(() => {
    const held = fingers.current;
    return () => {
      if (held.size > 0) turning.hold(false);
      held.clear();
    };
  }, [turning]);
  const onMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const was = fingers.current.get(event.pointerId);
    if (!was) return;
    const is = { x: event.clientX, y: event.clientY };
    const box = event.currentTarget.getBoundingClientRect();
    const radius = box.width / 2;
    const middle = { x: box.left + radius, y: box.top + radius };
    /** How far round a point the finger has gone, clockwise. */
    const round = (centre: { x: number; y: number }, from = was) => {
      const by = Math.atan2(is.y - centre.y, is.x - centre.x) - Math.atan2(from.y - centre.y, from.x - centre.x);
      return Math.atan2(Math.sin(by), Math.cos(by));
    };

    const other = [...fingers.current].find(([id]) => id !== event.pointerId)?.[1];
    fingers.current.set(event.pointerId, is);
    if (other) return turnBy((turn) => leant(turn, round(other)));
    const gone = { x: travelled.current.x + is.x - was.x, y: travelled.current.y + is.y - was.y };
    travelled.current = gone;
    if (doing.current) return turnBy((turn) => dragged(turn, doing.current!, (is.x - was.x) / radius, (is.y - was.y) / radius, round(middle)));
    if (Math.hypot(gone.x, gone.y) < decided) return;
    const whole = [gone.x / radius, gone.y / radius] as const;
    const from = begun.current;
    const drag = dragOf(turning.now(), whole, [(from.x - middle.x) / radius, (from.y - middle.y) / radius]);
    doing.current = drag;
    // From where the finger came down, so that it keeps hold of the place it took.
    turnBy((turn) => dragged(turn, drag, ...whole, round(middle, from)));
  };

  const onKey = (event: React.KeyboardEvent) => {
    const pointing: Record<string, [across: number, down: number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const way = pointing[event.key];
    if (!way) return;
    event.preventDefault();
    const by = event.shiftKey ? step : stride;
    // The way it points, or as near it as the globe leans, by whole degrees.
    turnBy((turn) => {
      const { east, south } = along(turn, ...way);
      return Math.abs(south) > Math.abs(east) + 1e-6 ? tipped(turn, (Math.sign(south) * by * Math.PI) / 180) : { ...turn, lon: wrapped(turn.lon - Math.sign(east) * by) };
    });
  };

  return (
    <canvas
      ref={canvas}
      className={["globe", className].filter(Boolean).join(" ")}
      role="application"
      tabIndex={0}
      aria-label={label}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
    />
  );
};

export default Globe;
