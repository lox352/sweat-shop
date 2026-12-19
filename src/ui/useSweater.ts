import { useMemo } from "react";
import type { Design } from "../pattern/design";
import type { SweaterStitches } from "../pattern/knitted";
import { editionFailed, loadEdition } from "../library/editions";
import { NoKnitting, knittingToHand } from "../library/knitting";
import { countedAt, yokeRounds } from "../reading/counted";
import { holdRegions } from "../reading/holds";
import { chartViews, viewFollowedAt } from "../reading/views";
import { type Saved, type SoFar, placesOf, soFarOf, upTo } from "../reading/places";

/**
 * A size's knitting, for a component: suspended, under the nearest Suspense,
 * while its frozen copy is fetched, and NoKnitting, for the nearest
 * KnittingBoundary, where it cannot be.
 */
export const useKnitting = (pattern: Design, sizeId: string, edition?: string, bottomUp?: boolean) => {
  const knitting = knittingToHand(pattern, sizeId, edition, bottomUp);
  if (!knitting) {
    if (editionFailed(pattern.id, sizeId, edition, bottomUp)) throw new NoKnitting(`${pattern.id} ${sizeId}`);
    // Either way it settles, and the page is drawn again to find which.
    throw loadEdition(pattern.id, sizeId, edition, bottomUp).then(() => undefined, () => undefined);
  }
  return knitting;
};

/** Nothing knitted yet. */
const notBegun = upTo(0);

/**
 * Where a project is in its knitting, each piece where it is (see
 * reading/places), and so what is worked: the same objects for as long as
 * the project's places are, so that whatever is drawn from them is not drawn
 * again for nothing.
 */
export const usePlaces = (knitting: SweaterStitches, saved: Saved) => {
  const { progress, pieces } = saved;
  // The pieces by what they say, not by the array they are kept in, which every write of the project makes anew.
  const said = pieces?.join(",");
  const places = useMemo(() => placesOf(knitting, { progress, pieces }), [knitting, progress, said]); // eslint-disable-line react-hooks/exhaustive-deps
  const soFar = useMemo(() => soFarOf(knitting, places), [knitting, places]);
  return { places, soFar };
};

/** A knitting to hand, and its rounds as the knitter counts them where the knitting has got to: see countedAt. */
export const useKnitted = (pattern: Design, built: SweaterStitches, soFar: SoFar = notBegun) => {
  const { view, index } = countedAt(pattern, built, soFar);
  const yoke = useMemo(() => yokeRounds(built), [built]);
  const holds = useMemo(() => holdRegions(built.stitches, built.holds), [built]);
  const views = useMemo(() => chartViews(built, pattern.pieces), [built, pattern]);
  // The view of the next instruction, the piece in hand's.
  const following = viewFollowedAt(views, built, soFar.progress);
  return { ...built, index, yoke, holdRegions: holds, view, views, following };
};
