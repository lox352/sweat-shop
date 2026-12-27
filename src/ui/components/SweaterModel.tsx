import React, { lazy, Suspense, useEffect, useMemo, useState } from "react";
import type { Design, SizeAbout, SlotId, Tension } from "../../pattern/design";
import type { SweaterStitches } from "../../pattern/knitted";
import type { Palette, Pulse } from "../../reading/palette";
import { twinWorked } from "../../reading/twins";
import { type SoFar, upTo } from "../../reading/places";
import { sweaterById } from "../../library/catalogue";
import { loadEdition } from "../../library/editions";
import { knittingToHand } from "../../library/knitting";
import { useShape } from "../useShape";
import type { Look } from "../model/look";
import Glass from "./Glass";
import PreviewBoundary from "./PreviewBoundary";
import { useTaps } from "./useTaps";
import "./SweaterModel.css";

/** Every stitch worked, in its wool. */
const everything = upTo(Infinity);

/** How tall the stage is, so nothing on the page moves when it arrives. */
export const sweaterCanvasHeight = 420;

/**
 * The 3D stage, loaded on demand: three.js is most of a megabyte, and a page
 * that is never scrolled to the sweater, or a phone that cannot draw it, has
 * no use for it. The placeholder is exactly the canvas's height.
 */
const SweaterStage = lazy(() => import("../model/SweaterStage"));

export interface SweaterModelProps {
  sweaterId: string;
  sizeId: string;
  palette: Palette;
  /** A wool to point out on it, once: see SweaterStage. */
  pulse?: Pulse;
  /** Wools are being picked on it: told the yarn tapped, or let go of with the glass there is to look closer with. */
  onPick?: (slot: SlotId) => void;
  /** What is worked, shown in its wool: see reading/places. */
  soFar: SoFar;
  /** The edition of the knitting to show, for a project that knits one its size has moved on from: see library/editions. */
  edition?: string;
  /** The tension that knitting is at, where it is not the size's own: a project recalculated for its knitter. */
  tension?: Tension;
  /** Knitted from the bottom up: see projects' Project.bottomUp. */
  bottomUp?: boolean;
  /** A knitting of the size that is nobody's project yet, drawn in place of the size's own: see OwnKnitting. */
  own?: OwnKnitting;
  /** As tall as what it is put in, where that has a height of its own: a stage. */
  fill?: boolean;
}

/** A pattern recalculated for a knitter on the design's page: pictured whole and in its wool, worn as its size is. */
export interface OwnKnitting {
  knitting: SweaterStitches;
  tension: Tension;
  /** Knitted from the bottom up, and drawn as its twin from the top down: every stitch turned over. See SweaterModel. */
  turned?: boolean;
}

/**
 * The stage, once how the size is worn is to hand. While that, or the
 * knitting, is on its way, it goes on showing the sweater it had.
 */
const Drawn: React.FC<{
  sweaterId: string;
  size: SizeAbout;
  knitting: SweaterStitches | undefined;
  /** The knitting is not to hand, and is on its way. */
  coming?: boolean;
  /** What the knitting is at, where that is not the size's own tension. */
  tension?: Tension;
  palette: Palette;
  pulse?: Pulse;
  onPick?: (slot: SlotId) => void;
  soFar: SoFar;
  /** Which of its stitches are worked, where that is not what `soFar` says of them: see SweaterStage. */
  worked?: Float32Array;
  /** Knitted the other way up from `knitting`, which it is drawn as: see SweaterStage. */
  turned?: boolean;
  fill?: boolean;
}> = ({ sweaterId, size, knitting, coming, tension = size, palette, pulse, onPick, soFar, worked, turned, fill }) => {
  const { waiting, shape } = useShape(sweaterId, size);
  const ready = useMemo(
    () => (!waiting && knitting ? { knitting, tension, shape, palette, soFar, worked, turned } : undefined),
    [waiting, knitting, tension, shape, palette, soFar, worked, turned],
  );
  const [last, setLast] = useState(ready);
  if (ready && ready !== last) setLast(ready);
  const drawn = ready ?? (waiting || coming ? last : undefined);
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [look, setLook] = useState<Look>();
  const taps = useTaps(look, onPick);
  return (
    <div className="sweater-model" style={fill ? undefined : { height: sweaterCanvasHeight }} {...taps}>
      <div className="sweater-canvas" role="img" aria-label="The sweater in three dimensions">
        <PreviewBoundary>
          <Suspense fallback={<p role="status">Loading 3D preview…</p>}>
            {drawn && <SweaterStage {...drawn} pulse={pulse} onLook={setLook} reducedMotion={reducedMotion} />}
          </Suspense>
        </PreviewBoundary>
      </div>
      {look && onPick && <Glass look={look} palette={palette} onPick={onPick} />}
    </div>
  );
};

/**
 * The edition a sweater knitted from the bottom up was turned over from, once
 * it is to hand: fetched, or the project's own, kept on the device with it.
 * Nothing, where it is from the top down or can't be had; and whether it is
 * still on its way.
 */
const useTwin = (sweater: Design, sizeId: string, from: string | undefined): { twin?: SweaterStitches; coming: boolean } => {
  const toHand = from ? knittingToHand(sweater, sizeId, from) : undefined;
  /** The one last asked for that has been answered, to hand now or not to be had. */
  const [answered, setAnswered] = useState<string>();
  useEffect(() => {
    if (!from || toHand) return;
    let live = true;
    const answer = () => live && setAnswered(from);
    void loadEdition(sweater.id, sizeId, from).then(answer, answer);
    return () => {
      live = false;
    };
  }, [sweater, sizeId, from, toHand]);
  return { twin: toHand, coming: !!from && !toHand && answered !== from };
};

/**
 * The sweater in three dimensions, on the design's page and a project's:
 * which knitting that is, and how its size is worn, are found here, and the
 * stage is handed what it is to draw.
 *
 * A sweater knitted from the bottom up is drawn as the same sweater from the
 * top down, which it was turned over from (see compiler/engine/bottom-up):
 * every stitch is one of that one's, in its shape, worked as its twin is
 * (see reading/twins). So its sleeves grow from the cuffs, then the body
 * from the hem, and the yoke closes over them to the neck. And each stitch
 * is drawn turned over: a stitch's V points back to the one it was worked
 * into, towards the cast-on, so from the bottom up it points down to the
 * cuff or the hem (see model/stitch-frame).
 */
const SweaterModel: React.FC<SweaterModelProps> = ({
  sweaterId,
  sizeId,
  edition,
  tension,
  bottomUp,
  palette,
  pulse,
  onPick,
  soFar,
  own,
  fill,
}) => {
  const sweater = sweaterById(sweaterId)!;
  // The size's knitting as the project knits it, which the page that shows this has to hand already; until it has, nothing is drawn.
  const knitting = knittingToHand(sweater, sizeId, edition, bottomUp);
  const from = knitting?.twins?.from;
  const { twin, coming } = useTwin(sweater, sizeId, own ? undefined : from);
  const drawn = from ? twin : knitting;
  const worked = useMemo(() => (knitting && twin && from ? twinWorked(knitting, twin, soFar) : undefined), [knitting, twin, from, soFar]);
  const size = sweater.sizes.find((one) => one.id === sizeId)!;
  // One stage, whichever it shows, so that going from one to the other it is still there.
  const shown = own ? { ...own, soFar: everything } : { knitting: drawn, coming, tension, soFar, worked, turned: !!from };
  return <Drawn sweaterId={sweaterId} size={size} palette={palette} pulse={pulse} onPick={onPick} fill={fill} {...shown} />;
};

export default SweaterModel;
