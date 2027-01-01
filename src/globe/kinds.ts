import type { Laying } from "./maps";
import { frontOf, laidBy, leanOf, particulars } from "./places";
import { inTheSky, skyFront, skyPlaceAt } from "./sky/places";
import { type Sky, isSky, keptSky, publishedSky, sameSky } from "./sky/which";
import type { Turn } from "./turn";
import { type Earth, isEarth, keptEarth, publishedEarth, sameEarth } from "./which";

/**
 * The globes there are to have on a jumper, and all that a page needs to say
 * or to keep of one before any is drawn.
 *
 * Whatever one is, it is a turn, a way of laying it, and what is on it: so
 * what turns one, lays one, keeps one and makes one again is the same for
 * them all, and asks here for what is not. What draws each is fetched when it
 * is wanted: see ui/globe/useLaying.
 */
export type Globe = Earth | Sky;
export type GlobeKindId = "earth" | "sky";

export interface GlobeKind {
  /** What it is called where it stands by itself: "Sky". In a line: "its sky". And as one of somebody's own: "a sky". */
  name: string;
  inLine: string;
  one: string;
  /** The one a jumper is published with. */
  published: Globe;
  /** One as it is kept, whether something read back is one, and whether two are the same. */
  keep(globe: Globe): Globe;
  is(value: unknown): value is Globe;
  same(a: Globe, b: Globe): boolean;
  /** What is at the middle of the front, in a few words: "Africa". */
  front(globe: Globe): string;
  /** Whether it leans, in a word or two, where the front doesn't say. */
  lean(globe: Globe): string | undefined;
  /** What a knitter has chosen of it but the way it is turned, in a few words each. */
  chosen(globe: Globe): string[];
  /** The page of its tab where the first of that is chosen, where there is any: see useLaying's kits, whose pages they are. */
  chosenOn(globe: Globe): string | undefined;
  /** Whether it has anything to be embroidered on it once it is knitted, which it then is unless a knitter would rather not. */
  embroidered: boolean;
}

export const kinds: Record<GlobeKindId, GlobeKind> = {
  earth: {
    name: "Earth",
    inLine: "Earth",
    one: "an Earth",
    published: publishedEarth,
    keep: (globe) => keptEarth(globe as Earth),
    is: isEarth,
    same: (a, b) => sameEarth(a as Earth, b as Earth),
    front: (globe) => frontOf(globe),
    lean: (globe) => leanOf(globe),
    chosen: (globe) => particulars(globe as Earth),
    chosenOn: (globe) => (globe.map ? "laid" : particulars(globe as Earth).length > 0 ? "on-it" : undefined),
    embroidered: false,
  },
  sky: {
    name: "Sky",
    inLine: "sky",
    one: "a sky",
    published: publishedSky,
    keep: (globe) => keptSky(globe as Sky),
    is: isSky,
    same: (a, b) => sameSky(a as Sky, b as Sky),
    front: (globe) => skyFront(globe as Sky),
    lean: (globe) => leanOf(globe, skyPlaceAt(globe as Sky) !== undefined),
    chosen: (globe) => [...laidBy(globe), ...inTheSky(globe as Sky)],
    chosenOn: (globe) => {
      const { map, outside, stars, faintest, edge, faded } = globe as Sky;
      return map || outside ? "laid" : stars !== publishedSky.stars || faintest !== publishedSky.faintest ? "stars" : faded || edge !== publishedSky.edge ? "milky-way" : undefined;
    },
    embroidered: true,
  },
};

/** Which kind one is. */
export const kindIdOf = (globe: Turn & Laying): GlobeKindId => ("stars" in globe ? "sky" : "earth");
export const kindOf = (globe: Turn & Laying): GlobeKind => kinds[kindIdOf(globe)];
/** Whether something read back is a globe, as its own kind keeps it. */
export const isGlobe = (value: unknown): value is Globe => typeof value === "object" && value !== null && kindOf(value as Globe).is(value);

/** One in a line, for a jumper that has it: "Africa at the front, leaning · no sea ice". */
export const saidOf = (globe: Globe): string => {
  const kind = kindOf(globe);
  const front = `${kind.front(globe)} at the front`;
  return [[front.charAt(0).toUpperCase() + front.slice(1), kind.lean(globe)].filter(Boolean).join(", "), ...kind.chosen(globe)].join(" · ");
};
