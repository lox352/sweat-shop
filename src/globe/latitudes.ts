import { adjacentStitchDistance } from "../constants";
import type { Knitting } from "../pattern/knitting";
import { isFabric, worksInto } from "../pattern/Stitch";
import type { Hang } from "./hangs";

/**
 * Latitudes laid down a jumper so that shapes keep true: a conformal map,
 * measured on the jumper as it hangs when worn.
 *
 * - The yoke is the northern hemisphere, the dividing round its equator.
 *   Going up a column, the Mercator ordinate grows by the distance climbed
 *   over the radius of the round - its length over the turn of longitude it
 *   covers. On a cone that is Lambert's conformal conic: the neck comes where
 *   it comes, around 70 degrees north.
 * - The body and each sleeve are the southern hemisphere, each round's radius
 *   its length over the longitudes it covers. Mercator never reaches the
 *   pole, so it is scaled to reach 65 south a few centimetres above the hem
 *   or cuff, and the rib and the rounds above it go on to the pole evenly:
 *   Antarctica all the way round every edge.
 * - Or so that sizes keep true, `areas`: every square centimetre of the
 *   jumper has as much of the globe on it as any other, as nearly as a map
 *   with each place on it once can have. What a round's knitting covers is
 *   its depth by its radius, a turn of longitude at a time, and what it takes
 *   of the globe is the same share of the sine of the latitude. The neck's
 *   opening is counted as the disc it is. There is more of a jumper below
 *   the dividing round than above it, so that is some way north of the
 *   equator, and level all round; and as the body and the sleeves all go from
 *   there to the pole, whichever is the longer has less to a centimetre.
 * - "As it hangs": the distances up the columns and round the rounds are the
 *   fabric's, as knitted, times how much longer or shorter the jumper came
 *   out where it hung on a body (see hangs). Without that, the fabric's own.
 */

const D = Math.PI / 180;
/** The Gudermannian: the latitude a Mercator ordinate stands for, in degrees. */
const gudermannian = (m: number) => (2 * Math.atan(Math.exp(m)) - Math.PI / 2) / D;
const mercator = (latDeg: number) => Math.log(Math.tan(Math.PI / 4 + (latDeg * D) / 2));
const wrap180 = (d: number) => d - 360 * Math.round(d / 360);

/** The latitude at which the ice begins, and how far above the end of a piece. */
const ICE = 65;
const iceCm = (piece: string) => (piece === "body" ? 6 : 5);

/** A table's value at a place from 0 to 1, between its entries. */
const along = (table: number[], t: number): number => {
  const x = Math.max(0, Math.min(1, t)) * (table.length - 1);
  const i = Math.min(table.length - 2, Math.floor(x));
  const f = x - i;
  return table[i] * (1 - f) + table[i + 1] * f;
};
/** A table's value at a place down it and a longitude round it. */
const alongAround = (table: number[][], t: number, lon: number): number => {
  const n = table[0].length;
  const x = ((wrap180(lon) + 180) / 360) * n - 0.5;
  const i = Math.floor(x);
  const f = x - i;
  const row = Math.max(0, Math.min(1, t)) * (table.length - 1);
  const r = Math.min(table.length - 2, Math.floor(row));
  const at = (j: number) => {
    const col = ((j % n) + n) % n;
    return table[r][col] * (1 - (row - r)) + table[r + 1][col] * (row - r);
  };
  return at(i) * (1 - f) + at(i + 1) * f;
};

/**
 * Each stitch's latitude, in degrees, by stitch id (NaN for steps), given each
 * fabric stitch's longitude and the centimetres in one of the knitting's units.
 */
export const latitudes = (knitting: Knitting, lonOf: (id: number) => number, cmPerUnit: number, hang?: Hang, areas = false): Float64Array => {
  const { stitches, rounds, roundPieces, roundKinds, roundHeight } = knitting;
  const fab = rounds.map((round) => round.filter((id) => isFabric(stitches[id])));
  const lastYoke = roundPieces.lastIndexOf("yoke");

  // Where each round is in its piece, from 0 at its first round to 1 at its last.
  const place = new Float64Array(rounds.length);
  const byPiece = new Map<string, number[]>();
  rounds.forEach((_, r) => {
    if (!fab[r].length) return;
    const list = byPiece.get(roundPieces[r]);
    if (list) list.push(r);
    else byPiece.set(roundPieces[r], [r]);
  });
  byPiece.forEach((list) => list.forEach((r, i) => (place[r] = list.length > 1 ? i / (list.length - 1) : 0)));
  const roundRatio = (r: number) => {
    if (!hang) return 1;
    const piece = roundPieces[r];
    return along(piece === "yoke" ? hang.yokeRound : piece === "body" ? hang.bodyRound : hang.sleeveRound, place[r]);
  };
  const riseRatio = (r: number, lon: number) => {
    if (!hang) return 1;
    const piece = roundPieces[r];
    if (piece === "yoke") return alongAround(hang.yokeRise, place[r], lon);
    return along(piece === "body" ? hang.bodyRise : hang.sleeveRise, place[r]);
  };

  // Each round's radius: its length over the turn of longitude it covers - a short row, its last whole round's.
  const lengthOf = (r: number) => fab[r].reduce((a, id) => a + (stitches[id].width ?? adjacentStitchDistance), 0) * cmPerUnit;
  const spanOf = (r: number): number => {
    if (roundPieces[r] === "yoke") return 2 * Math.PI;
    const lons = fab[r].map(lonOf);
    const steps = lons.map((l, i) => Math.abs(wrap180(lons[(i + 1) % lons.length] - l)));
    const typical = [...steps].sort((a, b) => a - b)[Math.floor(steps.length / 2)];
    return steps.filter((d) => d < typical * 5).reduce((a, b) => a + b, 0) * D;
  };
  const radius = new Float64Array(rounds.length);
  let lastWhole = 0;
  rounds.forEach((_, r) => {
    if (!fab[r].length) return;
    if ((roundKinds[r] ?? "round") === "round") lastWhole = r;
    radius[r] = (lengthOf(lastWhole) * roundRatio(lastWhole)) / spanOf(lastWhole);
  });
  // How far up a column from its round to the one it is worked into.
  const rise = (id: number, r: number) => (stitches[id].rise ?? roundHeight) * cmPerUnit * riseRatio(r, lonOf(id));

  // How much further down the map a centimetre of knitting goes, in a round: the Mercator ordinate; or, by area, the square centimetres to a radian.
  const worth = (r: number) => (areas ? radius[r] : 1 / radius[r]);

  // The yoke: that, down every column from the neck.
  const m = new Float64Array(stitches.length).fill(NaN);
  const lat = new Float64Array(stitches.length).fill(NaN);
  for (let r = 0; r <= lastYoke; r++) {
    for (const id of fab[r]) {
      const parents = worksInto(stitches[id]).filter((p) => Number.isFinite(m[p]));
      if (parents.length) m[id] = parents.reduce((a, p) => a + m[p], 0) / parents.length + rise(id, r) * worth(r);
    }
    fillBetween(fab[r], m);
  }
  // The divide's ordinate at each longitude - deeper at the back, for its short rows - is the equator.
  const edge = fab[lastYoke].map((id) => ({ lon: lonOf(id), m: m[id] })).sort((a, b) => a.lon - b.lon);
  const edgeAt = (lon: number) => {
    let hi = edge.findIndex((e) => e.lon >= lon);
    if (hi < 0) hi = 0;
    const lo = (hi - 1 + edge.length) % edge.length;
    const span = (edge[hi].lon - edge[lo].lon + 360) % 360 || 1;
    const t = Math.min(1, ((lon - edge[lo].lon + 360) % 360) / span);
    return edge[lo].m * (1 - t) + edge[hi].m * t;
  };
  // By area: how much of the jumper there is to a radian, above the divide and in each piece below it; what of it goes to a unit of the globe; and the sine of the latitude the divide is at.
  const spread = (piece: string) => byPiece.get(piece)!.reduce((sum, r) => sum + (fab[r].reduce((a, id) => a + rise(id, r), 0) / fab[r].length) * radius[r], 0);
  const evenly = () => {
    const north = radius[0] ** 2 / 2 + edge.reduce((sum, at) => sum + at.m, 0) / edge.length;
    // The pieces below come to rather more than one turn between them, as an underarm's stitches carry on the longitudes beside them: what counts is what they have to a turn.
    const below = [...byPiece.keys()].filter((piece) => piece !== "yoke").map((piece) => ({ span: spanOf(byPiece.get(piece)![0]), spread: spread(piece) }));
    const south = below.reduce((sum, piece) => sum + piece.span * piece.spread, 0) / below.reduce((sum, piece) => sum + piece.span, 0);
    const unit = (north + south) / 2;
    return { unit, divide: 1 - north / unit };
  };
  const even = areas ? evenly() : undefined;
  const latOf = (sine: number) => Math.asin(Math.max(-1, Math.min(1, sine))) / D;
  for (let r = 0; r <= lastYoke; r++) {
    for (const id of fab[r]) {
      const down = edgeAt(lonOf(id)) - m[id];
      lat[id] = even ? latOf(even.divide + down / even.unit) : gudermannian(down);
    }
    easeAlong(fab[r], lat, (roundKinds[r] ?? "round") === "round");
  }

  // Each piece below: Mercator down from the equator at its first round, scaled to reach the ice above its end.
  byPiece.forEach((list, piece) => {
    if (piece === "yoke") return;
    const ordinate: number[] = [];
    const length: number[] = [];
    let sum = 0;
    let cm = 0;
    for (const r of list) {
      const step = fab[r].reduce((a, id) => a + rise(id, r), 0) / fab[r].length;
      ordinate.push(sum + (step * worth(r)) / 2);
      length.push(cm + step / 2);
      sum += step * worth(r);
      cm += step;
    }
    if (even) {
      // From the divide's latitude to the pole at its end, whatever its own share of the jumper is.
      list.forEach((r, i) => {
        for (const id of fab[r]) lat[id] = latOf(even.divide - ((1 + even.divide) * ordinate[i]) / sum);
      });
      return;
    }
    let ice = list.length - 1;
    while (ice > 0 && cm - length[ice] < iceCm(piece)) ice--;
    const scale = mercator(ICE) / ordinate[ice];
    list.forEach((r, i) => {
      const south = i <= ice ? gudermannian(ordinate[i] * scale) : ICE + ((90 - ICE) * (length[i] - length[ice])) / (cm - length[ice]);
      for (const id of fab[r]) lat[id] = -Math.min(90, south);
    });
  });
  return lat;
};

/**
 * A round's values averaged over a few stitches either side. Where the back's
 * short rows turn, the columns either side of the turn have a round more or
 * less between them and the divide, and the map would jog a round there;
 * eased, it slopes across a few stitches instead.
 */
const EASE = 3;
const easeAlong = (ids: number[], values: Float64Array, closed: boolean) => {
  const n = ids.length;
  if (n < 2 * EASE + 1) return;
  const was = ids.map((id) => values[id]);
  ids.forEach((id, i) => {
    let sum = 0;
    let count = 0;
    for (let d = -EASE; d <= EASE; d++) {
      const j = closed ? (i + d + n) % n : i + d;
      if (j < 0 || j >= n) continue;
      sum += was[j];
      count++;
    }
    values[id] = sum / count;
  });
};

/**
 * A round's stitches with no value yet - a yoke's increases - given the values
 * of the stitches either side of them, so a new column starts level with its
 * neighbours. (Level with the round's mean, a new stitch on the back, where
 * the short rows make the yoke deeper, would start a column out of step with
 * the ones beside it all the way down.) The cast-on, where none has one, is
 * where the counting starts.
 */
const fillBetween = (fab: number[], values: Float64Array) => {
  const n = fab.length;
  const known = fab.map((id) => Number.isFinite(values[id]));
  const start = known.indexOf(true);
  if (start < 0) {
    for (const id of fab) values[id] = 0;
    return;
  }
  for (let k = 1; k < n; k++) {
    if (known[(start + k) % n]) continue;
    // A run of them, from one known to the next.
    let length = 1;
    while (!known[(start + k + length) % n]) length++;
    const before = values[fab[(start + k - 1) % n]];
    const after = values[fab[(start + k + length) % n]];
    for (let d = 1; d <= length; d++) {
      const t = d / (length + 1);
      values[fab[(start + k + d - 1) % n]] = before * (1 - t) + after * t;
    }
    k += length - 1;
  }
};
