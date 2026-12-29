import type { Globe, GlobeKindId } from "../../globe/kinds";
import type { Fabric } from "../../globe/fabric";
import type { Layable } from "../../globe/relaid";
import type { Tension } from "../../pattern/design";
import type { Embroidered, Sewn } from "./useEmbroidered";
import { NoKnitting } from "../../library/knitting";
import type { Lay } from "../../projects/lay";
import type { Palette } from "../../reading/palette";
import type { SweaterModelProps } from "../components/SweaterModel";
import type { Crowded } from "./OnItPage";
import type { Choosing } from "./useLaid";
import type { Turning } from "./useTurning";

/**
 * What lays one kind of globe on a jumper, and what it is chosen by. Each is
 * a file of its own, fetched for a design that is one. Written as they are
 * here, each is told of any globe and takes it for its own: a page only ever
 * has the one kind in hand.
 */
export interface GlobeKit {
  layableOf: typeof import("../../globe/relaid").layableOf;
  asTwin: typeof import("../../globe/relaid").asTwin;
  lay(...on: Parameters<Lay<Globe>>): ReturnType<Lay<Globe>>;
  withOwn: typeof import("../../projects/lay").withOwn;
  Stage: React.FC<SweaterModelProps & { turning: Turning; layable: () => Layable }>;
  TurnPage: React.FC<{ turning: Turning; palette: Palette }>;
  LaidPage: React.FC<{ turning: Turning; choosing: Choosing }>;
  /** A page of another way to turn it, of a kind that has one: next to the first. */
  over?: { id: string; label: string; Page: React.FC<{ turning: Turning }> };
  /** The pages there are after those, of what is on it. */
  more: { id: string; label: string; Page: React.FC<{ turning: Turning; crowds: Crowded; sewing: Sewn }> }[];
  /** What can be embroidered on it once it is knitted, of a globe that has any such thing. */
  embroidered?: (fabric: Fabric, globe: Globe, tension: Tension) => Embroidered;
}

/** Of each kind: what it is, once it is here, its coming, and whether it could not be had. */
interface Fetched {
  kit?: GlobeKit;
  coming?: Promise<void>;
  failed?: boolean;
  fetch: () => Promise<GlobeKit>;
}
const kits: Record<GlobeKindId, Fetched> = {
  earth: { fetch: async () => (await import("./laying")) as unknown as GlobeKit },
  sky: { fetch: async () => (await import("./sky/laying")) as unknown as GlobeKit },
};

/** Start fetching a kind's, where that has not been done. What could not be had is not asked for again until askForLayingAgain. */
export const fetchLaying = (kind: GlobeKindId): Promise<void> => {
  const it = kits[kind];
  return (it.coming ??= it.fetch().then(
    (kit) => {
      it.kit = kit;
    },
    () => {
      it.failed = true;
    },
  ));
};

/** Ask again for what could not be had: see KnittingBoundary. */
export const askForLayingAgain = () => {
  for (const it of Object.values(kits)) {
    if (it.failed) it.coming = undefined;
    it.failed = false;
  }
};

/** What a kind has, where it is here. */
export const layingToHand = (kind: GlobeKindId): GlobeKit | undefined => kits[kind].kit;

/**
 * What lays a globe on a jumper, for the page of a design that is one:
 * suspended while it is fetched, as the design's knitting is, and as if that
 * could not be had where it can't (see useSweater's useKnitting). Nothing, on
 * any other design's page.
 */
export const useLaying = (kind: GlobeKindId | undefined): GlobeKit | undefined => {
  if (!kind) return undefined;
  const { kit, failed } = kits[kind];
  if (kit) return kit;
  if (failed) throw new NoKnitting("what lays a globe on a jumper");
  throw fetchLaying(kind);
};
