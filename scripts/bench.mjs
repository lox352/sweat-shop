/**
 * How well a size settles: what each piece comes to, and where it hangs to.
 *
 *     npm run bench -- hamefarin m                 settle a size, and measure it
 *     npm run bench -- hamefarin m spring=400 springAcross=1,2
 *                                                  ...with any of src/physics/tuning.ts changed
 *
 * The tension is a stitch's width over its round's height in the plain
 * fabric of each piece, against what the size's tension asks for. On somebody
 * it is not that everywhere: a yoke is stretched over the shoulders, and a
 * sleeve bunches down an arm shorter than it. Frill is how much longer a
 * round is than the circle it encloses, one being round. See
 * src/physics/gauge.ts.
 */
import { readFileSync } from "node:fs";
import { bodyPath } from "./shapes.mjs";
import { withSite } from "./site.mjs";

const args = process.argv.slice(2);
const [id, sizeId] = args.filter((arg) => !arg.includes("="));
const overrides = Object.fromEntries(
  args.filter((arg) => arg.includes("=")).map((arg) => {
    const [key, value] = arg.split("=");
    return [key, value.includes(",") ? value.split(",").map(Number) : Number(value)];
  }),
);

await withSite(async (load) => {
  const { sweaterById } = await load("/src/compiler/designs/index.ts");
  const { buildSweater } = await load("/src/compiler/engine/engine.ts");
  const { readBody } = await load("/src/body/body.ts");
  const { wearerOf } = await load("/src/library/bodies/index.ts");
  const { isFabric } = await load("/src/pattern/Stitch.ts");
  const { settle } = await load("/src/physics/solver.ts");
  const { measurePiece } = await load("/src/physics/gauge.ts");

  const sweater = sweaterById(id);
  const size = sweater?.sizes.find((one) => one.id === sizeId);
  if (!size) throw new Error("Say which: npm run bench -- <design> <size>");
  const { knitting } = buildSweater(sweater, sizeId);
  const chest = wearerOf(size);
  const started = Date.now();
  const { positions, rested, seconds } = settle(knitting, size, readBody(Uint8Array.from(readFileSync(bodyPath(chest))).buffer), overrides);
  console.log(`${id}/${sizeId} on a chest of ${chest}cm: ${rested ? "settled" : "did not settle"} in ${seconds.toFixed(1)} seconds, which took ${((Date.now() - started) / 1000).toFixed(0)}`);
  for (const piece of [...new Set(knitting.roundPieces)]) {
    const gauge = measurePiece(knitting, positions, piece);
    const last = knitting.rounds[knitting.roundPieces.lastIndexOf(piece)].filter((stitch) => isFabric(knitting.stitches[stitch]));
    const heights = last.map((stitch) => positions[stitch * 3 + 1]);
    console.log(
      `  ${piece.padEnd(13)} tension ${gauge.ratio.toFixed(3)} against ${gauge.wanted.toFixed(3)} (${((gauge.ratio / gauge.wanted - 1) * 100).toFixed(1)}%), ` +
        `frill ${gauge.frill.toFixed(3)}, ends from ${Math.min(...heights).toFixed(1)} to ${Math.max(...heights).toFixed(1)}cm`,
    );
  }
});
