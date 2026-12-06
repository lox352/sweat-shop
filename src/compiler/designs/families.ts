import type { Family } from "../../pattern/design";
import stripsLinedOldest from "./wool-week-strips-lined-oldest";
import stripsLinedOldestShaped from "./wool-week-strips-lined-oldest-shaped";
import stripsOnceOldest from "./wool-week-strips-once-oldest";
import stripsOnceOldestShaped from "./wool-week-strips-once-oldest-shaped";
import felineRaglan from "./feline-raglan";
import felineYoke from "./feline-yoke";

/**
 * The designs that are one jumper made different ways, each family offered
 * as one: see pattern/design's Family. A design in none is offered alone.
 *
 * A design made another way is a design of its own, a file and a line in
 * index.ts as any other, and a line here in its family, with its choice of
 * each option.
 */
export const families: Family[] = [
  {
    id: "wool-week-sampler",
    name: "Wool Week Sampler",
    options: [
      {
        id: "yoke",
        label: "Yoke",
        choices: [
          { id: "round", label: "Round", about: "Grows evenly all the way round" },
          { id: "fitted", label: "Fitted", about: "Grows where a body has room" },
        ],
      },
      {
        id: "sleeves",
        label: "Sleeves",
        choices: [
          // Each Year Once: the last five hats down the sleeves, the body the five before them.
          { id: "own", label: "Their own", about: "The last five hats, each once", said: "own sleeves" },
          // Thirteen Strips: every hat down the yoke and the body, and the body's again down each sleeve.
          { id: "body", label: "The body's", about: "Its strips again, lined up", said: "sleeves lined up" },
        ],
      },
    ],
    designs: [
      { id: stripsOnceOldest.id, choices: { yoke: "round", sleeves: "own" } },
      { id: stripsOnceOldestShaped.id, choices: { yoke: "fitted", sleeves: "own" } },
      { id: stripsLinedOldest.id, choices: { yoke: "round", sleeves: "body" } },
      { id: stripsLinedOldestShaped.id, choices: { yoke: "fitted", sleeves: "body" } },
    ],
  },
  {
    id: "nasca-felines",
    name: "Nasca Felines",
    options: [
      {
        id: "yoke",
        label: "Yoke",
        choices: [
          { id: "raglan", label: "Raglan", about: "Grows at four lines" },
          { id: "round", label: "Round", about: "Grows in plain rounds, then straight" },
        ],
      },
    ],
    designs: [
      { id: felineRaglan.id, choices: { yoke: "raglan" } },
      { id: felineYoke.id, choices: { yoke: "round" } },
    ],
  },
];
