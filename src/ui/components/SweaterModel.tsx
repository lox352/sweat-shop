import React, { lazy, Suspense, useEffect, useMemo, useState } from "react";
import type { Design } from "../../pattern/design";
import type { SweaterStitches } from "../../pattern/knitted";
import { Palette } from "../../reading/palette";
import { twinWorked } from "../../reading/twins";
import { type SoFar, upTo } from "../../reading/places";
import { sweaterById } from "../../library/catalogue";
import { loadEdition } from "../../library/editions";
import { knittingToHand } from "../../library/knitting";
import { type Shape, useShape } from "../useShape";
import PreviewBoundary from "./PreviewBoundary";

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
  /** What is worked, shown in its wool: see reading/places. */
  soFar: SoFar;
  /** The edition of the knitting to show, for a project that knits one its size has moved on from: see library/editions. */
  edition?: string;
  /** Knitted from the bottom up: see projects' Project.bottomUp. */
  bottomUp?: boolean;
  /** As tall as what it is put in, where that has a height of its own: a stage. */
  fill?: boolean;
}

/** The stage, and under it what there is to say of the shape it is drawn in. */
const Drawn: React.FC<{
  knitting: SweaterStitches | undefined;
  palette: Palette;
  soFar: SoFar;
  /** Which of its stitches are worked, where that is not what `soFar` says of them: see SweaterStage. */
  worked?: Float32Array;
  /** Knitted the other way up from `knitting`, which it is drawn as: see SweaterStage. */
  turned?: boolean;
  fill?: boolean;
  shape: Shape;
}> = ({ knitting, palette, soFar, worked, turned, fill, shape: { settled, waiting, settling, unsettled } }) => {
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return (
    <>
      <div
        className="sweater-canvas"
        style={fill ? undefined : { height: sweaterCanvasHeight }}
        role="img"
        aria-label="The sweater in three dimensions"
      >
        <PreviewBoundary>
          <Suspense fallback={<p role="status">Loading 3D preview…</p>}>
            {!waiting && knitting && (
              <SweaterStage
                knitting={knitting}
                palette={palette}
                soFar={soFar}
                worked={worked}
                reducedMotion={reducedMotion}
                settled={settled}
                turned={turned}
              />
            )}
          </Suspense>
        </PreviewBoundary>
      </div>
      {settling !== undefined && (
        <p className="sweater-settling" role="status">
          Settling your sweater into its shape. It is drawn laid out until then.
          <progress
            value={settling}
            max={1}
            aria-label="How far the settling has got"
          />
        </p>
      )}
      {unsettled && (
        <p className="sweater-settling" role="status">
          This sweater could not be settled into its shape here, and is drawn
          laid out.
        </p>
      )}
    </>
  );
};

/**
 * The edition a sweater knitted from the bottom up was turned over from, once
 * it is to hand: fetched, or the project's own, kept on the device with it.
 * Nothing, where it is from the top down or can't be had.
 */
const useTwin = (sweater: Design, sizeId: string, from: string | undefined): SweaterStitches | undefined => {
  const toHand = from ? knittingToHand(sweater, sizeId, from) : undefined;
  const [, fetched] = useState(0);
  useEffect(() => {
    if (!from || toHand) return;
    let live = true;
    const again = () => live && fetched((count) => count + 1);
    void loadEdition(sweater.id, sizeId, from).then(again, again);
    return () => {
      live = false;
    };
  }, [sweater, sizeId, from, toHand]);
  return toHand;
};

/**
 * The sweater in three dimensions, on the design's page and a project's:
 * which knitting that is, and whether it has a settled shape, are found here,
 * and the stage is handed what it is to draw.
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
  bottomUp,
  palette,
  soFar,
  fill,
}) => {
  const sweater = sweaterById(sweaterId)!;
  // The size's knitting as the project knits it, which the page that shows this has to hand already; until it has, nothing is drawn.
  const knitting = knittingToHand(sweater, sizeId, edition, bottomUp);
  const from = knitting?.twins?.from;
  const twin = useTwin(sweater, sizeId, from);
  const drawn = from ? twin : knitting;
  const shape = useShape(sweaterId, sizeId, from ?? edition, drawn);
  const worked = useMemo(() => (knitting && twin && from ? twinWorked(knitting, twin, soFar) : undefined), [knitting, twin, from, soFar]);
  return <Drawn knitting={drawn} palette={palette} soFar={soFar} worked={worked} turned={!!from} fill={fill} shape={shape} />;
};

/**
 * A knitting that is nobody's project yet - a pattern recalculated for a
 * knitter on the design's page - in three dimensions, in the shape it was
 * settled into before it was shown (see Sweater, and useShapes), or laid out
 * where it did not come to rest.
 */
export const OwnModel: React.FC<{
  knitting: SweaterStitches;
  /** Where its fabric came to rest, where it did. */
  settled: Float32Array | undefined;
  palette: Palette;
  progress: number;
  /** Knitted from the bottom up, and drawn as its twin from the top down: every stitch turned over. See SweaterModel. */
  turned?: boolean;
  fill?: boolean;
}> = ({ knitting, settled, palette, progress, turned, fill }) => {
  const shape: Shape = useMemo(() => (settled ? { settled, waiting: false } : { waiting: false, unsettled: true }), [settled]);
  const soFar = useMemo(() => upTo(progress), [progress]);
  return <Drawn knitting={knitting} palette={palette} soFar={soFar} turned={turned} fill={fill} shape={shape} />;
};

export default SweaterModel;
