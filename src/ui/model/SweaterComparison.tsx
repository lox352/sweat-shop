import { useEffect, useMemo, useState } from "react";
import type { Tension } from "../../pattern/design";
import type { SweaterStitches } from "../../pattern/knitted";
import type { Palette } from "../../reading/palette";
import type { Shape } from "../useShape";
import { place } from "./placed";
import SweaterStage from "./SweaterStage";
import { upTo } from "../../reading/places";
import "./SweaterComparison.css";

/** Every stitch worked, in its wool. */
const everything = upTo(Infinity);

export interface Candidate {
  id: string;
  label: string;
  knitting: SweaterStitches;
  /** Its yarns: each may be in a colourway placed on it. */
  palette: Palette;
  /** Its tension: each is drawn its true size beside the others. */
  tension: Pick<Tension, "stitchesPer10cm">;
}

/** How tall each is drawn, where there is room for them all and where there is not. */
const heights = { wide: 300, tight: 210 };
/** Narrower than this, there is room for two side by side and no more. */
const narrow = "(max-width: 640px)";

/**
 * Several knittings of one size side by side, to compare: each whole, in its
 * wool, and on the same person; all to one scale, from one place, so that
 * what differs between them is what differs in the sweaters. One scale is one
 * camera, each framed for all of them: they are all in centimetres (see
 * placed), whatever tension each is at.
 *
 * They are turned, moved and zoomed as one thing. A finger is taken up by
 * one surface over all of them, which every sweater's camera listens to:
 * each does the same with it, so a drag begun on one and carried over the
 * gap to the next, or a pinch with a finger on each, is one gesture.
 *
 * Where there is room for only two, the first - the one the others are
 * compared with - and the one chosen.
 */
export default function SweaterComparison({ candidates, shape, chosen, fill }: { candidates: Candidate[]; /** How the size they are all of is worn: see ui/useShape. */ shape: Shape; chosen: string; /** As tall as what it is put in: a stage. */ fill?: boolean }) {
  const [tight, setTight] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.(narrow).matches);
  useEffect(() => {
    const query = window.matchMedia?.(narrow);
    const changed = () => setTight(!!query?.matches);
    query?.addEventListener("change", changed);
    return () => query?.removeEventListener("change", changed);
  }, []);
  const extremes = candidates.map(({ knitting, tension }) => place(knitting, tension, shape.worn).extremes);
  // One frame for all of them, the same so long as they are the same sweaters: a colourway arriving moves nothing.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const frame = useMemo(() => extremes.flat(), extremes);
  const [surface, setSurface] = useState<HTMLElement | null>(null);
  const shown = candidates.filter((one, at) => !tight || at === 0 || one.id === chosen);

  return (
    <div className={fill ? "sweater-comparison fills" : "sweater-comparison"}>
      {shown.map((one) => (
        <figure key={one.id} className={one.id === chosen ? "sweater-compared chosen" : "sweater-compared"}>
          <div className="sweater-canvas" style={fill ? undefined : { height: tight ? heights.tight : heights.wide }} role="img" aria-label={`${one.label}, in three dimensions`}>
            {surface && (
              <SweaterStage
                knitting={one.knitting}
                tension={one.tension}
                shape={shape}
                frame={frame}
                surface={surface}
                palette={one.palette}
                soFar={everything}
                // Turned, each stops where it is let go: a glide would be a glide drawn on all of them.
                reducedMotion
              />
            )}
          </div>
          <figcaption>{one.label}</figcaption>
        </figure>
      ))}
      {/* Over them all, and the gaps between: where they are taken hold of. */}
      <div className="sweater-comparison-surface" ref={setSurface} aria-hidden="true" />
    </div>
  );
}
