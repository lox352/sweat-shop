import { existsSync } from "node:fs";
import { readShapes, shapeNamer, shapePath, sizeKey } from "./shapes.mjs";
import { withSite } from "./site.mjs";

/**
 * Which sizes need settling: those whose shape, as shapes.mjs would name it
 * now, is not the one recorded, or is not there. An interrupted run is picked
 * up where it stopped.
 *
 *   node scripts/plan-shapes.mjs            say which
 *   node scripts/plan-shapes.mjs --check    and fail if there are any
 */
export const shapesPlan = async (load) => {
  const { sweaters } = await load("/src/compiler/designs/index.ts");
  const { buildSweater } = await load("/src/compiler/engine/engine.ts");
  const { wearerOf } = await load("/src/library/bodies/index.ts");
  const shapeOf = await shapeNamer(load);
  const shapes = readShapes();
  return sweaters.flatMap((sweater) =>
    sweater.sizes.map((size) => {
      const { knitting } = buildSweater(sweater, size.id);
      const chest = wearerOf(size);
      const shape = shapeOf(knitting, size, chest);
      const settled = existsSync(shapePath(shape));
      return { id: sweater.id, size: size.id, chest, shape, stitches: knitting.stitches.length, settled, needed: !settled || shapes[sizeKey(sweater.id, size.id)] !== shape };
    }),
  );
};

if (process.argv[1]?.endsWith("plan-shapes.mjs")) {
  const needed = (await withSite(shapesPlan)).filter((target) => target.needed);
  console.log(needed.length ? needed.map((target) => `${target.id}/${target.size}`).join(" ") : "Every sweater's sizes are settled and current.");
  if (process.argv.includes("--check") && needed.length) process.exitCode = 1;
}
