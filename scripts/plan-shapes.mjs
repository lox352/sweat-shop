import { existsSync } from "node:fs";
import { readShapes, shapeNamer, shapePath, sizeKey } from "./shapes.mjs";
import { withSite } from "./site.mjs";

/**
 * Which sizes need settling: those whose shape, as shapes.mjs would name it
 * now, is not the one recorded, or is not there. An interrupted run is picked
 * up where it stopped. And which shapes are of a size no design has now.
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

/** The sizes recorded that no design has any longer. */
export const goneFrom = (shapes, plan) => {
  const sizes = new Set(plan.map(({ id, size }) => sizeKey(id, size)));
  return Object.keys(shapes).filter((key) => !sizes.has(key));
};

if (process.argv[1]?.endsWith("plan-shapes.mjs")) {
  const plan = await withSite(shapesPlan);
  const needed = plan.filter((target) => target.needed);
  const gone = goneFrom(readShapes(), plan);
  if (needed.length) console.log(needed.map((target) => `${target.id}/${target.size}`).join(" "));
  if (gone.length) console.log(`No longer a size: ${gone.join(" ")}`);
  if (!needed.length && !gone.length) console.log("Every sweater's sizes are settled and current.");
  if (process.argv.includes("--check") && (needed.length || gone.length)) process.exitCode = 1;
}
