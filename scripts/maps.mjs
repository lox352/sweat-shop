import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createServer } from "vite";

/**
 * The other ways of laying the Earth on a jumper, as small tables: see
 * src/globe/maps, which reads them.
 *
 * They are worked out by jumpers.whichlooklike.earth, whose maps they are,
 * from its own jumpers as they hang on a body - the same knitting as the
 * Earth jumpers here - and so from a checkout of that site:
 *
 *   npm run maps -- ../jumpers-which-look-like-earth
 *
 * That site hasn't the children's sizes: scripts/maps-children has the patch
 * that gives it them, and without it only the grown-ups' maps are made again.
 *
 * One file for each yoke, neck and size, whichever way up it is knitted: 83KB, fetched only once a knitter asks for one of them. An
 * Earth jumper somebody has started is made again from its link by laying
 * the Earth on it again, so a table that changes is another jumper: made
 * afresh only where a map was wrong.
 */
const rows = 24;
const cols = 48;
const pieces = ["yoke", "body", "sleeve-right", "sleeve-left"];
const yokes = ["raglan", "fitted", "round"];
const necks = ["rib", "plain"];
const out = "public/maps";
const listed = "src/library/maps/maps.json";

/** A direction halfway, or part of the way, from one to another. */
const between = (a, b, w) => {
  const v = [0, 1, 2].map((k) => a[k] * (1 - w) + b[k] * w);
  const length = Math.hypot(...v) || 1;
  return v.map((x) => x / length);
};

/** Which way a round looks, `t` of the way round it, between the two stitches either side; a sleeve's, no further than its ends. */
const lookAt = (round, dir, t, closed) => {
  const of = ({ i }) => [dir[i * 3], dir[i * 3 + 1], dir[i * 3 + 2]];
  const n = round.length;
  const next = round.findIndex((stitch) => stitch.t > t);
  if (next > 0) return between(of(round[next - 1]), of(round[next]), (t - round[next - 1].t) / (round[next].t - round[next - 1].t));
  if (!closed) return of(round[next === 0 ? 0 : n - 1]);
  const [last, first] = [round[n - 1], round[0]];
  const gap = first.t + 1 - last.t;
  return between(of(last), of(first), (next === 0 ? t + 1 - last.t : t - last.t) / gap);
};

/**
 * A jumper is the same on both sides, but it does not always settle so: a
 * child's came to rest with the top of one sleeve as much as 4cm below the
 * other's, and its Earth leant with it. So a child's maps are each evened with
 * themselves seen in a mirror, every stitch of a round with the one as far
 * round it the other way, and a sleeve's with the other sleeve's - as the
 * shapes on the stage are (src/worn/balance). By how far round, and not by
 * where a column began at the neck: a round yoke's increases drift a little
 * round it, so that on the way down those come to be different places.
 *
 * The grown-ups' were published as their jumpers settled, a little uneven at
 * most, and a map that is published stays as it is.
 */
const children = new Set(["k1", "k2", "k3", "k4"]);
const mirrored = { yoke: "yoke", body: "body", "sleeve-right": "sleeve-left", "sleeve-left": "sleeve-right" };
/** `around` is each piece's whole plain rounds, their stitches in the order they are knitted. */
const evened = (dir, around) => {
  const out = Float64Array.from(dir);
  const look = (i) => [dir[i * 3], dir[i * 3 + 1], dir[i * 3 + 2]];
  for (const piece of pieces) {
    around[piece].forEach((round, r) => {
      const across = around[mirrored[piece]][r];
      if (across.length !== round.length) throw new Error(`the ${piece}'s round ${r} has no mirror image`);
      round.forEach((i, k) => {
        const [ahead, left, up] = look(across[round.length - 1 - k]);
        out.set(between(look(i), [ahead, -left, up], 0.5), i * 3);
      });
    });
  }
  return out;
};

/** The maps of a yoke, neck and size, as Earth's own site lays them: each fabric stitch's direction, and each piece's whole plain rounds. */
const laid = async (site, root, yoke, neck, size) => {
  const load = (path) => site.ssrLoadModule(path);
  const { knit, defaultTension } = await load("/src/design/grade.ts");
  const { fabricOf } = await load("/src/earth/fabric.ts");
  const { pose } = await load("/src/knitting/physics/pose.ts");
  const { adjacentStitchDistance } = await load("/src/knitting/constants.ts");
  const { unpackWorn, wornPositions } = await load("/src/design/worn.ts");
  const { ribsOf } = await load("/src/earth/ribs.ts");
  const { garmentOf } = await load("/src/earth/garment.ts");
  const { fittedMap } = await load("/src/earth/maps.ts");
  const { fromPoint } = await load("/src/earth/even.ts");
  const { isFabric } = await load("/src/knitting/pattern/Stitch.ts");

  const file = readFileSync(join(root, `public/worn/${yoke}-${size}${neck === "plain" ? "-plain" : ""}.bin`));
  const worn = unpackWorn(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
  const at = (tension) => {
    const { knitting } = knit({ construction: yoke, size, tension, neck, direction: "top-down" }).knitted;
    const cm = 10 / tension.stitchesPer10cm / adjacentStitchDistance;
    const fabric = fabricOf(knitting, cm);
    const hangs = wornPositions(knitting, worn, cm, pose(knitting, { armAngle: 8 }).positions);
    const { rib } = ribsOf(knitting, fabric.index, fabric.ids.length);
    return { knitting, fabric, hangs, rib, garment: garmentOf(knitting, fabric.index, rib, fabric.lon, hangs, 10 / tension.stitchesPer10cm, 10 / tension.roundsPer10cm) };
  };
  const jumper = at(defaultTension);
  // The same one more loosely, which the site finds its maps on and carries them back from.
  const loose = at({ stitchesPer10cm: 16, roundsPer10cm: 18 });
  const { knitting, fabric, hangs, rib } = jumper;
  const n = fabric.ids.length;
  const fabricIn = (round) => round.filter((id) => isFabric(knitting.stitches[id]));

  // The middle of the trunk, level with the underarms, for the map seen from there.
  const divide = fabricIn(knitting.rounds[knitting.roundPieces.indexOf("body")]);
  const middle = [0, 1, 2].map((k) => divide.reduce((sum, id) => sum + hangs[id * 3 + k], 0) / divide.length);
  const places = new Float32Array(n * 3);
  fabric.ids.forEach((id, i) => places.set(hangs.subarray(id * 3, id * 3 + 3), i * 3));

  const rounds = Object.fromEntries(pieces.map((piece) => [piece, []]));
  const around = Object.fromEntries(pieces.map((piece) => [piece, []]));
  knitting.rounds.forEach((round, r) => {
    const stitches = fabricIn(round).map((id) => fabric.index[id]);
    if (!stitches.length || (knitting.roundKinds[r] ?? "round") !== "round" || rib[stitches[0]] >= 0) return;
    const piece = knitting.roundPieces[r];
    // Round the yoke by where a stitch's column comes from, which a round need not begin at the start of, and round the rest evenly: as src/globe/maps reads them.
    const places = stitches.map((i, k) => ({ i, t: piece === "yoke" ? fabric.lon[i] / 360 + 0.5 : (k + 0.5) / stitches.length }));
    around[piece].push(stitches);
    rounds[piece].push(places.sort((a, b) => a.t - b.t));
  });
  const seam = (kind) => fittedMap(kind, jumper.garment, loose.garment, n).seam;
  // In the order of maps' mapIds.
  const maps = [seam("conformal"), seam("even"), fromPoint(places, middle)];
  return { rounds, maps: children.has(size) ? maps.map((dir) => evened(dir, around)) : maps };
};

const tableOf = (rounds, dir, closed) =>
  Array.from({ length: rows }, (_, row) => {
    const down = (row / (rows - 1)) * (rounds.length - 1);
    const above = Math.min(rounds.length - 2, Math.floor(down));
    return Array.from({ length: cols }, (_, col) => {
      const t = closed ? (col + 0.5) / cols : col / (cols - 1);
      return between(lookAt(rounds[above], dir, t, closed), lookAt(rounds[above + 1], dir, t, closed), down - above);
    });
  }).flat(2);

const root = process.argv[2] && resolve(process.argv[2]);
if (!root) throw new Error("npm run maps -- <a checkout of jumpers-which-look-like-earth>");
const site = await createServer({ root, configFile: false, server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true }, logLevel: "error", appType: "custom" });
try {
  mkdirSync(out, { recursive: true });
  const { sizes } = await site.ssrLoadModule("/src/design/grade.ts");
  // Those of a size that checkout hasn't got are kept as they are.
  const names = JSON.parse(readFileSync(listed, "utf8"));
  for (const [yoke, neck] of necks.flatMap((neck) => yokes.map((yoke) => [yoke, neck]))) {
    for (const { id } of sizes) {
      const name = `${yoke}${neck === "plain" ? "-plain" : ""}-${id}`;
      const { rounds, maps } = await laid(site, root, yoke, neck, id);
      const numbers = [1, rows, cols, 0];
      for (const dir of maps) for (const piece of pieces) for (const x of tableOf(rounds[piece], dir, !piece.startsWith("sleeve"))) numbers.push(Math.round(x * 32767));
      const file = Buffer.from(Int16Array.from(numbers).buffer);
      writeFileSync(join(out, `${name}.bin`), file);
      names[name] = createHash("sha256").update(file).digest("hex").slice(0, 12);
      console.log(`${name}: ${Math.round(file.length / 1024)}KB`);
    }
  }
  writeFileSync(listed, `${JSON.stringify(names, undefined, 1)}\n`);
  console.log(`From ${execFileSync("git", ["-C", root, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim()}.`);
} finally {
  await site.close();
}
