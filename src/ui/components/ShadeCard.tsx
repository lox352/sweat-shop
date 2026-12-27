import React, { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { LaidOut, Wool, WoolId } from "../../pattern/yarns";
import { inkOn } from "../../reading/palette";
import "./ShadeCard.css";

/** How near a card is looked at: every shade at once, near enough to tap, and near enough to be named. */
export type Zoom = "whole" | "near" | "named";
const zooms: Zoom[] = ["whole", "near", "named"];

/** How many across, where the card scrolls: what its shades were laid out for (scripts/shade-cards.mjs). */
const across = { near: 7, named: 4 };

/** How much further apart two fingers go, or nearer, for the next step of the zoom. */
const spread = 1.3;

/** What a small tile says of its shade: the number it is bought by, or its name without what is said of it aside. */
const short = ({ code, name }: Wool) => code || name.replace(/^Natural dye: /, "").replace(/ \(.*\)$/, "");
const inFull = ({ name, code, soldOut }: Wool) => `${name}${code ? ` ${code}` : ""}${soldOut ? ", not in stock" : ""}`;

type Mark = "is-chosen" | "is-closest" | undefined;

const Tile = memo<{ wool: Wool; zoom: Zoom; state: Mark; onTake: (wool: Wool) => void }>(({ wool, zoom, state, onTake }) => (
  <button
    type="button"
    // A card of every shade is slid over, and is no place to be led through by the Tab key: nearer, its shades are.
    tabIndex={zoom === "whole" ? -1 : undefined}
    className={state ? `shade ${state}` : "shade"}
    data-wool={wool.id}
    style={{ background: wool.hex, color: inkOn(wool.hex) }}
    aria-label={inFull(wool)}
    aria-pressed={state === "is-chosen"}
    onClick={() => onTake(wool)}
  >
    {zoom === "near" && <span>{short(wool)}</span>}
    {zoom === "named" && (
      <>
        <strong>{wool.name}</strong>
        <span>{wool.code}</span>
      </>
    )}
  </button>
));

/** Farther and nearer: the two ends of the zoom, for whoever is not pinching. */
export const ZoomButtons: React.FC<{ zoom: Zoom; onZoom: (zoom: Zoom) => void }> = ({ zoom, onZoom }) => {
  const at = zooms.indexOf(zoom);
  return (
    <div className="shade-zoom">
      <button type="button" aria-label="See more shades" disabled={at === 0} onClick={() => onZoom(zooms[at - 1])}>
        −
      </button>
      <button type="button" aria-label="See the shades larger" disabled={at === zooms.length - 1} onClick={() => onZoom(zooms[at + 1])}>
        +
      </button>
    </div>
  );
};

/**
 * A yarn's shades as a card of them, laid out by colour, that is looked at
 * from three distances: the whole of it, to slide a finger over; near, seven
 * across, each with the number it is bought by; and nearer, four across, each
 * with its name. It is pinched from one to the next, or stepped by whoever
 * shows it (see ZoomButtons), and what was being looked at stays in sight.
 *
 * Down the side of a card that scrolls is the whole of it, small: where in
 * the colours what is in sight comes, and somewhere to slide to another.
 */
const ShadeCard: React.FC<{
  /** What it is a card of, for a screen reader. */
  label: string;
  laid: LaidOut;
  zoom: Zoom;
  onZoom: (zoom: Zoom) => void;
  /** The shade the wool is in; and where it is in none of these, the one nearest to it. */
  chosen?: WoolId;
  closest?: WoolId;
  /** Which time a wool was picked it is for: at another, it opens again on the shade the wool is in. */
  of: number;
  /** The shade a finger sliding over them is on; and none, where it was the first of two, which are a pinch. */
  onTry: (wool: Wool | undefined) => void;
  /** The shade tapped, or let go of. */
  onTake: (wool: Wool) => void;
}> = ({ label, laid, zoom, onZoom, chosen, closest, of, onTry, onTake }) => {
  const box = useRef<HTMLDivElement>(null);
  const shades = laid[zoom];
  const columns = zoom === "whole" ? Math.ceil(shades.length / laid.rows) : across[zoom];
  /** The shade to have in the middle when it is next looked at from elsewhere, where that is not the one marked. */
  const keep = useRef<WoolId>();

  const wasOf = useRef(of);
  if (wasOf.current !== of) {
    wasOf.current = of;
    keep.current = undefined;
  }

  const step = useCallback(
    (by: number, over?: Element | null) => {
      const next = zooms[zooms.indexOf(zoom) + by];
      if (!next) return;
      keep.current = over?.closest<HTMLElement>("[data-wool]")?.dataset.wool ?? keep.current;
      onZoom(next);
    },
    [zoom, onZoom],
  );

  // Two fingers, or a trackpad's pinch, which comes as a wheel with Ctrl.
  useEffect(() => {
    const card = box.current!;
    let apart: number | undefined;
    let wheeled = 0;
    const between = ({ touches: [a, b] }: TouchEvent) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const middle = ({ touches: [a, b] }: TouchEvent) => document.elementFromPoint((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    const onStart = (event: TouchEvent) => {
      apart = event.touches.length === 2 ? between(event) : undefined;
    };
    const onMove = (event: TouchEvent) => {
      if (apart === undefined || event.touches.length !== 2) return;
      event.preventDefault();
      const by = between(event) / apart;
      if (by < spread && by > 1 / spread) return;
      apart = between(event);
      step(by > 1 ? 1 : -1, middle(event));
    };
    const onEnd = (event: TouchEvent) => {
      if (event.touches.length < 2) apart = undefined;
    };
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      if (event.timeStamp - wheeled < 350) return;
      wheeled = event.timeStamp;
      step(event.deltaY < 0 ? 1 : -1, document.elementFromPoint(event.clientX, event.clientY));
    };
    card.addEventListener("touchstart", onStart, { passive: true });
    card.addEventListener("touchmove", onMove, { passive: false });
    card.addEventListener("touchend", onEnd);
    card.addEventListener("touchcancel", onEnd);
    card.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      card.removeEventListener("touchstart", onStart);
      card.removeEventListener("touchmove", onMove);
      card.removeEventListener("touchend", onEnd);
      card.removeEventListener("touchcancel", onEnd);
      card.removeEventListener("wheel", onWheel);
    };
  }, [step]);

  const tiles = shades.map((wool) => (
    <Tile key={wool.id} wool={wool} zoom={zoom} state={wool.id === chosen ? "is-chosen" : wool.id === closest ? "is-closest" : undefined} onTake={onTake} />
  ));
  return (
    <div className="shade-card" ref={box} role="group" aria-label={label}>
      {zoom === "whole" ? (
        <Whole
          shades={shades}
          rows={laid.rows}
          columns={columns}
          onTry={onTry}
          onTake={(wool) => {
            keep.current = undefined;
            onTake(wool);
          }}
        >
          {tiles}
        </Whole>
      ) : (
        // Another card, or this one from elsewhere, opens where it is to; the same one stays where it was scrolled.
        <Scrolled key={`${label} ${zoom} ${of}`} zoom={zoom} shades={shades} columns={columns} marked={chosen ?? closest} keep={keep}>
          {tiles}
        </Scrolled>
      )}
    </div>
  );
};

/** Every shade at once, edge to edge: a finger slid over it tries each it comes to, is told which, since it is over it, and takes the one it is let go on. */
const Whole: React.FC<{ shades: Wool[]; rows: number; columns: number; onTry: (wool: Wool | undefined) => void; onTake: (wool: Wool) => void; children: React.ReactNode }> = ({
  shades,
  rows,
  columns,
  onTry,
  onTake,
  children,
}) => {
  const [under, setUnder] = useState<{ wool: Wool; x: number; y: number }>();
  const over = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const place = (at: number, size: number, count: number) => Math.min(count - 1, Math.max(0, Math.floor((at / size) * count)));
    const [x, y] = [event.clientX - rect.left, event.clientY - rect.top];
    const wool = shades[Math.min(shades.length - 1, place(x, rect.width, columns) * rows + place(y, rect.height, rows))];
    if (wool !== under?.wool) onTry(wool);
    setUnder({ wool, x: Math.min(rect.width - 70, Math.max(70, x)), y });
  };
  const drop = () => {
    setUnder(undefined);
    onTry(undefined);
  };
  return (
    <div
      className="shades-whole"
      style={{ gridTemplateRows: `repeat(${rows}, 1fr)` }}
      onPointerDown={(event) => {
        if (!event.isPrimary) {
          // The first of two is a pinch begun: what it came down on was not meant.
          if (under) drop();
          return;
        }
        event.currentTarget.setPointerCapture(event.pointerId);
        over(event);
      }}
      onPointerMove={(event) => {
        if (under && event.isPrimary) over(event);
      }}
      onPointerUp={(event) => {
        if (!under || !event.isPrimary) return;
        setUnder(undefined);
        onTake(under.wool);
      }}
      onPointerCancel={drop}
    >
      {children}
      {under && (
        <span className="shade-under" style={{ left: under.x, top: under.y, background: under.wool.hex, color: inkOn(under.wool.hex) }}>
          {under.wool.name}
        </span>
      )}
    </div>
  );
};

/** So many across and scrolled, with the whole of it small down the side. */
const Scrolled: React.FC<{
  zoom: Zoom;
  shades: Wool[];
  columns: number;
  /** The shade marked, which it opens on - or on the one to `keep` in the middle, where there is one, as there is once this is scrolled away from the shade marked. */
  marked?: WoolId;
  keep: React.MutableRefObject<WoolId | undefined>;
  children: React.ReactNode;
}> = ({ zoom, shades, columns, marked, keep, children }) => {
  const list = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const sight = useRef<HTMLSpanElement>(null);

  const follow = useCallback(() => {
    const { scrollTop, scrollHeight, clientHeight } = list.current!;
    // All of it in sight, there is nowhere to slide to.
    strip.current!.hidden = scrollHeight <= clientHeight + 1;
    sight.current!.style.top = `${(scrollTop / scrollHeight) * 100}%`;
    sight.current!.style.height = `${(clientHeight / scrollHeight) * 100}%`;
  }, []);

  // Opened on what is marked: once, since what is chosen after that is under the finger.
  useLayoutEffect(() => {
    const box = list.current!;
    const first = [keep.current, marked].map((id) => id && box.querySelector<HTMLElement>(`[data-wool="${id}"]`)).find(Boolean);
    if (first) {
      const [inBox, tile] = [box.getBoundingClientRect(), first.getBoundingClientRect()];
      box.scrollTop += tile.top - inBox.top - (inBox.height - tile.height) / 2;
    }
    follow();
    const sized = new ResizeObserver(follow);
    sized.observe(box);
    return () => sized.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onScroll = () => {
    follow();
    const { scrollTop, scrollHeight, clientHeight } = list.current!;
    const rowAt = (y: number) => Math.floor((y / scrollHeight) * Math.ceil(shades.length / columns));
    const row = Math.floor(shades.findIndex((wool) => wool.id === marked) / columns);
    const seen = row >= rowAt(scrollTop) && row <= rowAt(scrollTop + clientHeight);
    keep.current = seen ? undefined : shades[Math.min(shades.length - 1, rowAt(scrollTop + clientHeight / 2) * columns + Math.floor(columns / 2))]?.id;
  };

  const stripes = useMemo(
    () =>
      Array.from({ length: Math.ceil(shades.length / columns) }, (_, row) => {
        const wools = shades.slice(row * columns, (row + 1) * columns).map((wool) => wool.hex);
        return wools.length > 1 ? `linear-gradient(90deg, ${wools.join(", ")})` : wools[0];
      }),
    [shades, columns],
  );
  const slide = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const box = list.current!;
    box.scrollTop = ((event.clientY - rect.top) / rect.height) * box.scrollHeight - box.clientHeight / 2;
  };
  return (
    <>
      <div className={`shades-scrolled is-${zoom}`} ref={list} style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }} onScroll={onScroll}>
        {children}
      </div>
      <div
        className="shade-strip"
        ref={strip}
        aria-hidden="true"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          slide(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) slide(event);
        }}
      >
        {stripes.map((background, row) => (
          <i key={row} style={{ background }} />
        ))}
        <span ref={sight} />
      </div>
    </>
  );
};

export default ShadeCard;
