/**
 * Lays each yarn's shades out by colour, for the card they are chosen from:
 * `src/pattern/yarns/shade-cards.json`.
 *
 *     node scripts/shade-cards.mjs
 *
 * Wanted again when a yarn's shades, or their colours, change: the yarns'
 * test says so.
 *
 * Colours have three dimensions and a card has two, so no order puts every
 * shade beside all it is like. This puts each as near them as a card allows.
 * Shades begin where they would be on a rainbow - along the card by hue, the
 * undyed and the greys after the rest, and across it from light to dark - and
 * are then dealt out again and again, each time to the places whose
 * surroundings they are most like, the surroundings looked at closer each
 * time. Each deal is the best there is for all of them together (an
 * assignment, solved exactly), and a shade is still drawn a little towards
 * its place on the rainbow, so that the card goes on reading as one.
 *
 * Three cards a yarn, since a neighbour across is not a neighbour once there
 * are fewer across: every shade at once, as wide as a phone has room for;
 * seven across; and four, with room for a name.
 */
import { writeFileSync } from "node:fs";
import { withSite } from "./site.mjs";

/** How many shades across the cards that scroll: see ShadeCard. */
const across = { near: 7, named: 4 };
/** How wide a card of every shade is for its height, as a phone has room for it. */
const shape = 369 / 200;
/** Too few to be sorted by anything but how light they are. */
const few = 14;

/**
 * Who goes where, at the least cost in all: `cost[place * n + shade]`, and
 * the answer is the shade for each place. The shortest augmenting path, a
 * place at a time (Jonker and Volgenant's way of the Hungarian method).
 */
const assign = (cost, n) => {
  const u = new Float64Array(n + 1), v = new Float64Array(n + 1);
  const placeOf = new Int32Array(n + 1), way = new Int32Array(n + 1);
  for (let place = 1; place <= n; place++) {
    placeOf[0] = place;
    let at = 0;
    const least = new Float64Array(n + 1).fill(Infinity), used = new Uint8Array(n + 1);
    do {
      used[at] = 1;
      const from = placeOf[at];
      let step = Infinity, next = 0;
      for (let shade = 1; shade <= n; shade++) {
        if (used[shade]) continue;
        const spare = cost[(from - 1) * n + shade - 1] - u[from] - v[shade];
        if (spare < least[shade]) (least[shade] = spare), (way[shade] = at);
        if (least[shade] < step) (step = least[shade]), (next = shade);
      }
      for (let shade = 0; shade <= n; shade++) {
        if (used[shade]) (u[placeOf[shade]] += step), (v[shade] -= step);
        else least[shade] -= step;
      }
      at = next;
    } while (placeOf[at] !== 0);
    do {
      placeOf[at] = placeOf[way[at]];
      at = way[at];
    } while (at);
  }
  const out = new Int32Array(n);
  for (let shade = 1; shade <= n; shade++) out[placeOf[shade] - 1] = shade - 1;
  return [...out];
};

/** The middle of what is around each place: the mean of a square of the card about it, of the places there are. */
const surroundings = (colours, cells, rows, columns, reach) =>
  cells.map(([row, column]) => {
    const sum = [0, 0, 0];
    let count = 0;
    cells.forEach(([r, c], at) => {
      if (Math.abs(r - row) > reach || Math.abs(c - column) > reach) return;
      count++;
      for (let k = 0; k < 3; k++) sum[k] += colours[at][k];
    });
    return sum.map((part) => part / count);
  });

/** Shades on a card of these places, the rainbow running along it - left to right where it is `wide`, else down - as the shade for each place. */
const laidOut = (seen, cells, rows, columns, wide) => {
  const n = seen.length;
  // Hue told more than lightness, as the eye does between neighbours.
  const colours = seen.map(([l, a, b]) => [l, 2.2 * a, 2.2 * b]);
  const chroma = seen.map(([, a, b]) => Math.hypot(a, b));
  const hue = seen.map(([, a, b]) => ((Math.atan2(b, a) * 180) / Math.PI + 375) % 360);
  const dull = seen.map(([l], at) => chroma[at] < 0.042 || (chroma[at] < 0.055 && l < 0.45));
  const [along, over] = wide ? [1, 0] : [0, 1];
  const [length, breadth] = wide ? [columns, rows] : [rows, columns];
  // Where each comes in the rainbow: by hue, then the undyed from the warm to the cool.
  const order = [
    ...seen.map((_, at) => at).filter((at) => !dull[at]).sort((a, b) => hue[a] - hue[b]),
    ...seen.map((_, at) => at).filter((at) => dull[at]).sort((a, b) => seen[b][2] - seen[a][2]),
  ];
  const turn = [];
  order.forEach((shade, at) => (turn[shade] = at));
  // And how dark it is among those that come near it there.
  const dark = seen.map((one, at) => {
    const near = seen
      .map((_, other) => other)
      .sort((a, b) => Math.abs(turn[a] - turn[at]) + (dull[a] !== dull[at] ? 1e3 : 0) - (Math.abs(turn[b] - turn[at]) + (dull[b] !== dull[at] ? 1e3 : 0)))
      .slice(0, 3 * breadth);
    return (near.filter((other) => seen[other][0] > one[0]).length / near.length) * (breadth - 1);
  });
  const pull = new Float64Array(n * n);
  cells.forEach((cell, place) => {
    for (let shade = 0; shade < n; shade++) {
      pull[place * n + shade] = (((cell[along] - turn[shade] / breadth) / length) * 4) ** 2 + ((cell[over] - dark[shade]) / breadth) ** 2;
    }
  });
  let at = assign(pull, n);
  let reach = Math.max(2.2, Math.min(rows, columns) * 0.16);
  const cost = new Float64Array(n * n);
  for (let deal = 0; deal < 60; deal++, reach *= 0.95) {
    const around = surroundings(at.map((shade) => colours[shade]), cells, rows, columns, Math.max(1, Math.round(reach)));
    for (let place = 0; place < n; place++) {
      for (let shade = 0; shade < n; shade++) {
        let apart = 0;
        for (let k = 0; k < 3; k++) apart += (around[place][k] - colours[shade][k]) ** 2;
        cost[place * n + shade] = apart + 0.02 * pull[place * n + shade];
      }
    }
    at = assign(cost, n);
  }
  return at;
};

/** How unlike each shade is to those beside it and under it, on average. */
const patchiness = (seen, at, cells) => {
  const place = new Map(cells.map(([row, column], k) => [`${row} ${column}`, at[k]]));
  const steps = cells.flatMap(([row, column], k) =>
    [`${row + 1} ${column}`, `${row} ${column + 1}`].filter((key) => place.has(key)).map((key) => Math.hypot(...seen[at[k]].map((part, d) => part - seen[place.get(key)][d]))),
  );
  return steps.reduce((sum, step) => sum + step, 0) / Math.max(1, steps.length);
};

await withSite(async (load) => {
  const { cardedWeights, woolRanges } = await load("/src/pattern/yarns/index.ts");
  const { seenAs } = await load("/src/pattern/yarns/colour.ts");
  const cards = {};
  const lay = (id, wools) => {
    const seen = wools.map((wool) => seenAs(wool.hex));
    const n = wools.length;
    const sorted = (cells, rows, columns, wide) =>
      n < few ? seen.map((_, at) => at).sort((a, b) => seen[b][0] - seen[a][0]) : laidOut(seen, cells, rows, columns, wide);
    const rows = Math.ceil(n / Math.max(1, Math.min(n, Math.ceil(Math.sqrt(n * shape)))));
    const columns = Math.ceil(n / rows);
    // Filled a column at a time, so that what is left over is at the end of the greys.
    const down = wools.map((_, at) => [at % rows, Math.floor(at / rows)]);
    const card = { rows, whole: sorted(down, rows, columns, true) };
    const told = [patchiness(seen, card.whole, down)];
    for (const [name, wide] of Object.entries(across)) {
      const cells = wools.map((_, at) => [Math.floor(at / wide), at % wide]);
      card[name] = sorted(cells, Math.ceil(n / wide), wide, false);
      told.push(patchiness(seen, card[name], cells));
    }
    cards[id] = card;
    console.log(`${String(n).padStart(4)} ${id}: ${told.map((one) => one.toFixed(3)).join(" ")}`);
  };
  for (const range of woolRanges()) lay(range.id, range.wools);
  for (const weight of cardedWeights) lay(weight, woolRanges().filter((range) => range.weight === weight).flatMap((range) => range.wools));
  writeFileSync("src/pattern/yarns/shade-cards.json", `${JSON.stringify(cards)}\n`);
});
