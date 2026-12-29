import { SweaterPattern } from "./types";
import hamefarin from "./hamefarin";
import paulKlee from "./paul-klee";
import stripsLinedOldest from "./wool-week-strips-lined-oldest";
import stripsLinedOldestShaped from "./wool-week-strips-lined-oldest-shaped";
import stripsOnceOldest from "./wool-week-strips-once-oldest";
import stripsOnceOldestShaped from "./wool-week-strips-once-oldest-shaped";
import felineRaglan from "./feline-raglan";
import felineYoke from "./feline-yoke";
import earthRaglan from "./earth-raglan";
import earthRaglanPlain from "./earth-raglan-plain";
import earthFitted from "./earth-fitted";
import earthFittedPlain from "./earth-fitted-plain";
import earthRound from "./earth-round";
import earthRoundPlain from "./earth-round-plain";
import skyRaglan from "./sky-raglan";
import skyRaglanPlain from "./sky-raglan-plain";
import skyFitted from "./sky-fitted";
import skyFittedPlain from "./sky-fitted-plain";
import skyRound from "./sky-round";
import skyRoundPlain from "./sky-round-plain";

/**
 * Every design the site knows about.
 *
 * Adding one is adding one file beside this one and one line here - and, for
 * one that is another way of making a design here, a line in its family: see
 * families.ts. Nothing about the site assumes how many there are.
 */
export const sweaters: SweaterPattern[] = [
  hamefarin,
  paulKlee,
  // The Wool Week samplers, one file each: see wool-week/strips.
  stripsOnceOldest,
  stripsOnceOldestShaped,
  stripsLinedOldest,
  stripsLinedOldestShaped,
  // The Nasca felines, one file each: see felines.
  felineRaglan,
  felineYoke,
  // The whole Earth, a yoke and a neck each: see earth.
  earthRaglan,
  earthRaglanPlain,
  earthFitted,
  earthFittedPlain,
  earthRound,
  earthRoundPlain,
  // The night sky, a yoke and a neck each: see sky.
  skyRaglan,
  skyRaglanPlain,
  skyFitted,
  skyFittedPlain,
  skyRound,
  skyRoundPlain,
];

export const sweaterById = (id: string): SweaterPattern | undefined =>
  sweaters.find((sweater) => sweater.id === id);

export { families } from "./families";
export * from "./types";
