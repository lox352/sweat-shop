import React, { lazy, Suspense, useEffect, useMemo, useState } from "react";
import type { Design, SizeAbout, Tension } from "../../pattern/design";
import type { SweaterStitches } from "../../pattern/knitted";
import { Palette } from "../../reading/palette";
import { twinWorked } from "../../reading/twins";
import { type SoFar, upTo } from "../../reading/places";
import { sweaterById } from "../../library/catalogue";
import { loadEdition } from "../../library/editions";
import { knittingToHand } from "../../library/knitting";
import { type View, front, views } from "../model/views";
import { useShape } from "../useShape";
import PreviewBoundary from "./PreviewBoundary";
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
  /** What is worked, shown in its wool: see reading/places. */
  soFar: SoFar;
  /** The edition of the knitting to show, for a project that knits one its size has moved on from: see library/editions. */
  edition?: string;
  /** The tension that knitting is at, where it is not the size's own: a project recalculated for its knitter. */
  tension?: Tension;
  /** Knitted from the bottom up: see projects' Project.bottomUp. */
  bottomUp?: boolean;
  /** As tall as what it is put in, where that has a height of its own: a stage. */
  fill?: boolean;
}

/** The stage, once how the size is worn is to hand, and over it which side it is seen from and whether whoever wears it is. */
const Drawn: React.FC<{
  sweaterId: string;
  size: SizeAbout;
  knitting: SweaterStitches | undefined;
  /** What the knitting is at, where that is not the size's own tension. */
  tension?: Tension;
  palette: Palette;
  soFar: SoFar;
  /** Which of its stitches are worked, where that is not what `soFar` says of them: see SweaterStage. */
  worked?: Float32Array;
  /** Knitted the other way up from `knitting`, which it is drawn as: see SweaterStage. */
  turned?: boolean;
  fill?: boolean;
}> = ({ sweaterId, size, knitting, tension = size, palette, soFar, worked, turned, fill }) => {
  const { waiting, shape } = useShape(sweaterId, size);
  const [view, setView] = useState<View>(front);
  const [showBody, setShowBody] = useState(true);
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return (
    <div className="sweater-model" style={fill ? undefined : { height: sweaterCanvasHeight }}>
      <div className="sweater-canvas" role="img" aria-label="The sweater in three dimensions">
        <PreviewBoundary>
          <Suspense fallback={<p role="status">Loading 3D preview…</p>}>
            {!waiting && knitting && (
              <SweaterStage
                knitting={knitting}
                tension={tension}
                shape={shape}
                showBody={showBody}
                view={view}
                palette={palette}
                soFar={soFar}
                worked={worked}
                reducedMotion={reducedMotion}
                turned={turned}
              />
            )}
          </Suspense>
        </PreviewBoundary>
      </div>
      <div className="sweater-views" role="group" aria-label="How the sweater is seen">
        {views.map((one) => (
          <button key={one.id} type="button" onClick={() => setView({ ...one })}>
            {one.label}
          </button>
        ))}
        {shape.body && (
          <button type="button" aria-pressed={showBody} onClick={() => setShowBody((shown) => !shown)}>
            Body
          </button>
        )}
      </div>
    </div>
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
  soFar,
  fill,
}) => {
  const sweater = sweaterById(sweaterId)!;
  // The size's knitting as the project knits it, which the page that shows this has to hand already; until it has, nothing is drawn.
  const knitting = knittingToHand(sweater, sizeId, edition, bottomUp);
  const from = knitting?.twins?.from;
  const twin = useTwin(sweater, sizeId, from);
  const drawn = from ? twin : knitting;
  const worked = useMemo(() => (knitting && twin && from ? twinWorked(knitting, twin, soFar) : undefined), [knitting, twin, from, soFar]);
  const size = sweater.sizes.find((one) => one.id === sizeId)!;
  return <Drawn sweaterId={sweaterId} size={size} knitting={drawn} tension={tension} palette={palette} soFar={soFar} worked={worked} turned={!!from} fill={fill} />;
};

/**
 * A knitting that is nobody's project yet - a pattern recalculated for a
 * knitter on the design's page - in three dimensions, whole and in its wool,
 * worn as its size is.
 */
export const OwnModel: React.FC<{
  sweaterId: string;
  size: SizeAbout;
  knitting: SweaterStitches;
  tension: Tension;
  palette: Palette;
  /** Knitted from the bottom up, and drawn as its twin from the top down: every stitch turned over. See SweaterModel. */
  turned?: boolean;
  fill?: boolean;
}> = (props) => <Drawn {...props} soFar={everything} />;

export default SweaterModel;
