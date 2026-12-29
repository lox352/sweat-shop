/**
 * What the built site costs a phone to fetch, against what it may.
 *
 *     npm run build && npm run budgets
 *
 * Gzipped, as it goes over the wire - all but the shapes, bodies and maps,
 * which are served as they are: GitHub Pages compresses no file it does not
 * know the kind of. A few things are fetched at different
 * times, and each has its own budget:
 *
 * - the page: everything a visit fetches before anything else, which is
 *   what stands between a knitter and their chart;
 * - the 3D stage: three.js and the drawing of the sweater, fetched only when
 *   the sweater is on screen;
 * - a shape: how one size is worn, fetched with it (see scripts/shapes.mjs);
 * - a body: whoever wears it, fetched with that (see library/bodies);
 * - a globe's maps: the other ways it can be laid on a size, fetched when a
 *   knitter asks for one (see library/maps);
 * - a frozen edition: one size's knitting, fetched when that size is shown
 *   (see library/editions);
 * - the fitting: the designs' planners and the engine, in a worker, fetched
 *   only when a knitter asks for the rest of their sweater to be worked out
 *   again for their tension (see library/fit);
 * - the yarns: every shade there is and the cards they are laid out on,
 *   fetched only when a wool is to be changed (see ui/components/useYarns);
 * - the globe: the map of the Earth, or the stars, and what turns them and
 *   lays them on a jumper, fetched only for a jumper that has one on it, in
 *   a few files and all of them together (see ui/globe/useLaying).
 *
 * - the towns: every one a sky can be over, and its time zone, fetched when a
 *   knitter looks for one (see globe/sky/towns).
 *
 * Each budget leaves some room over what the site costs now, so that it
 * fails on a real jump rather than on every change.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const kb = 1024;
/*
 * The page's was 170KB, and the site had grown to exactly that. The two Wool
 * Week samplers bring it to 195KB: thirteen hats' charts and every colourway
 * they were published in, and the planning, knitting and palettes that make
 * a jumper of them. Their nine many-colour palettes, tens of yarns each,
 * bring it to 211KB; stitch markers drawn up the chart, the underarm torn
 * apart in the Body view, and each part of the samplers' trim in its own
 * darkest yarn, to 220KB. By 229KB, the chart gliding to the next stitch
 * where it will be, worked out ahead, brings it to 230KB, a hundred bytes
 * over: 240KB. The two Nasca feline jumpers - their felines a vector model
 * drawn as stitches at whatever size a jumper has room for, and the raglan
 * and round-yoke knitting that lays them in - bring it to 242KB: 250KB.
 * Then the designs' own files and the engine go from the site altogether: a
 * page reads the designs from a catalogue and their knitting from frozen
 * copies, and is 198KB: 210KB. A sweater worked out for its knitter is
 * worked out in workers the page does not carry, but what the page does
 * with one is its own - a tension asked for and compared, the preview of a
 * fit, knitting and shapes kept on the device, an update joined part way,
 * a colourway placed on it - and brings it to 210KB: 220KB. The chart
 * keeping its place as it is looked about - the way back to the stitch
 * being knitted, the round numbers kept beside the box, a block of columns
 * opening or closing round the box held off the screen, and a pinch carried
 * along with the fingers - brings it to 221KB: 230KB. Rows left whole, never
 * closed up, take it back to 220KB. The felines redrawn from closer traces,
 * with their sleeves' and cuffs' creatures, bring it to 228KB; and a card
 * that shows a front, a raglan's bands closed up with their corners folded
 * out, to 231KB: 240KB. It has since grown to 235KB, and rows closing up
 * again, between two that show stitches, bring it to 236KB; the chart torn
 * wherever a stitch's neighbour is left out, its lines closing only between
 * stitches that touch, and a finger its pivot, to 237KB; the finger keeping
 * hold of the stitch it came down on, to 238KB. The chart caught up with
 * the ends of the scroll, and a scroll set at rest checked, bring it to
 * 240KB; the debug panel taken out, with the ways of scrolling it chose
 * between, takes it back to 237KB. Every size knitted from the bottom up -
 * its chart laid out under the yoke, a view as each piece's stitches are
 * live, the words for its holds and grafts, the sweater drawn as its twin
 * from the top down, and the choice of it - brings it to 243KB: 250KB.
 * Designs made more than one way offered as one, each family a card and its
 * ways chosen on its page, and the samplers a fourth way, Thirteen Strips
 * under a fitted yoke, bring it to 246KB. Where each piece of a sweater is,
 * read off its knitting, for the pieces to be knitted in any order, brings
 * it to 249KB; and the way to choose one, with Undo a piece at a time and
 * the panel waiting for a piece another must be knitted for, to 251KB: 260KB.
 * The notes that say so, at the moments it matters, bring it to 252KB; and
 * the way to another piece from the chart's tabs and the jumper's page, to
 * 253KB. The yarns had been counted here, though no visit fetches them until
 * a wool is changed: with a budget of their own, and a card of their shades
 * to look at from nearer or farther, the page is 222KB: 230KB.
 * What there is to know of a globe before one is laid - which Earth a jumper
 * has, kept with it and in its link, and the tab it is turned on - brings it
 * to 230KB, the map and the laying being fetched only for a globe: 240KB.
 * The Night Sky - its beads and its colourways, on the chart and in the
 * catalogue - brings it to 239KB, and what there is to say of a sky, its
 * constellations among it, to 240KB: 250KB.
 */
// The globes are 86KB, the two of them: the Earth's map 20KB of it, and the stars and the Milky Way 35KB.
// The yarns were 33KB, and every one's shades laid out by colour, at three distances, bring them to 39KB.
// A frozen edition of the largest size is 28KB: Thirteen Strips, shaped, in 4XL from the bottom up.
/*
 * The fitting worker was 78KB - every design's planner and charts, and the
 * engine - and had grown to 90KB. A yoke shaped to the body brings it to
 * 100KB: how its increases are placed, and the bodies they are placed by,
 * eight sizes' tables of room kept as each depth's difference from the one
 * above (6KB; written out whole they were 18KB): 110KB. A sweater fitted
 * from the cast-on and turned over, to be knitted from the bottom up (see
 * compiler/engine/bottom-up), brings it to 110KB: 120KB. The felines
 * tidied as pixel art - their faces drawn again from even shapes, the back
 * one's whiskers alike either side, and their claws - bring it to 117KB:
 * 130KB. The Whole Earth, which a jumper planned again has laid on it again,
 * brings it to 160KB: the map (17KB, its half a million cells written as
 * runs from coast to coast) and how each size hangs, which the map is laid by
 * (11KB): 180KB. The Night Sky, laid again the same way, brings it to 201KB,
 * nearly all of it the sky: 2,851 stars, two directions, a brightness and a
 * colour each (25KB), and the Milky Way (8KB): 215KB.
 */
const budgets = { page: 250 * kb, stage: 260 * kb, shape: 200 * kb, body: 250 * kb, maps: 100 * kb, edition: 40 * kb, fitting: 215 * kb, yarns: 50 * kb, globe: 100 * kb, towns: 850 * kb };

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)],
  );
const gzipped = (path) => gzipSync(readFileSync(path), { level: 9 }).length;
const served = (path) => statSync(path).size;
const kind = (path) =>
  /\/Sweater(Stage|Comparison)-[^/]+\.js$/.test(path) ? "stage" : /\/fit\.worker-[^/]+\.js$/.test(path) ? "fitting" : /\/yarns-[^/]+\.js$/.test(path) ? "yarns" : /\/(lay|lay-earth|lay-sky|laying|relaid|Turner|turn)-[^/]+\.(js|css)$/.test(path) ? "globe" : "page";

const assets = files("dist/assets").filter((path) => /\.(js|css)$/.test(path));
const page = assets.filter((path) => kind(path) === "page").reduce((total, path) => total + gzipped(path), 0);
// Frozen editions are served as they are, beside the assets: the largest stands for them all.
const largestOf = (dir, budget, weigh = gzipped) =>
  (existsSync(dir) ? files(dir) : []).map((path) => [path.replace("dist/", ""), weigh(path), budget]).sort((a, b) => b[1] - a[1]).slice(0, 1);
// What turns and lays a globe is in several files, whichever of the two it is, and their budget is for them all.
const globes = assets.filter((path) => kind(path) === "globe").reduce((total, path) => total + gzipped(path), 0);
const largest = [...largestOf("dist/editions", budgets.edition), ...largestOf("dist/shapes", budgets.shape, served), ...largestOf("dist/bodies", budgets.body, served), ...largestOf("dist/maps", budgets.maps, served), ...largestOf("dist/places", budgets.towns)];
const rows = [
  ["the page", page, budgets.page],
  ["the globes, the Earth and the sky", globes, budgets.globe],
  ...largest,
  ...assets
    .filter((path) => !["page", "globe"].includes(kind(path)))
    .map((path) => [path.replace("dist/assets/", ""), gzipped(path), budgets[kind(path)]]),
];
let over = 0;
for (const [name, size, budget] of rows) {
  const verdict = size > budget ? "OVER" : "ok";
  if (size > budget) over++;
  console.log(`${verdict.padEnd(4)} ${String(Math.round(size / kb)).padStart(4)}KB of ${Math.round(budget / kb)}KB  ${name}`);
}
if (over) {
  console.error(`${over} over budget`);
  process.exitCode = 1;
}
