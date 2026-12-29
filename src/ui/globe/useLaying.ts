import { NoKnitting } from "../../library/knitting";

type Laying = typeof import("./laying");

let laying: Laying | undefined;
let coming: Promise<void> | undefined;
let failed = false;

/** Start fetching it, where that has not been done. What could not be had is not asked for again until askForLayingAgain. */
export const fetchLaying = (): Promise<void> =>
  (coming ??= import("./laying").then(
    (module) => {
      laying = module;
    },
    () => {
      failed = true;
    },
  ));

/** Ask again for what could not be had: see KnittingBoundary. */
export const askForLayingAgain = () => {
  if (failed) coming = undefined;
  failed = false;
};

/**
 * What lays a globe on a jumper, for the page of a design that is one:
 * suspended while it is fetched, as the design's knitting is, and as if that
 * could not be had where it can't (see useSweater's useKnitting). Nothing, on
 * any other design's page.
 */
export const useLaying = (wanted: boolean): Laying | undefined => {
  if (!wanted || laying) return wanted ? laying : undefined;
  if (failed) throw new NoKnitting("what lays a globe on a jumper");
  throw fetchLaying();
};
