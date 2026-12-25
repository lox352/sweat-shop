import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";

/**
 * Shapes: how each size of each design hangs on somebody, settled once and
 * kept, `public/shapes/<name>.bin`. `shapes.json` says which is each size's.
 *
 * A shape is named by a hash of everything it follows from: the fabric - each
 * stitch's kind, what it is linked to and how wide and tall it is, and the
 * rounds from each piece's seam (see physics/topology) - and its tension; the
 * body it was settled on; and the physics that settled it. So a size wants
 * settling again when, and only when, one of those has changed. Not for a
 * recolouring, nor a step added, which are no part of the fabric.
 *
 * Until it is settled again a size keeps the shape it had: any knitting can
 * be laid on it, and a shape a little out of date is a better drawing of a
 * sweater than none.
 */
export const shapesDir = "public/shapes";
export const shapesFile = "src/library/shapes/shapes.json";
export const bodyPath = (chest) => `public/bodies/${chest}.bin`;

/**
 * Everything the settling runs on, and what a settled knitting is kept as.
 * Named one by one and hashed by what each holds, so that moving a file
 * changes no shape's name. Not how a fabric is told apart (physics/topology),
 * which is hashed itself, nor the bench's measuring tape (physics/gauge).
 */
export const physicsFiles = [
  "src/constants.ts",
  "src/body/body.ts",
  "src/physics/columns.ts",
  "src/physics/dress.ts",
  "src/physics/pose.ts",
  "src/physics/ropes.ts",
  "src/physics/solver.ts",
  "src/physics/ties.ts",
  "src/physics/touch.ts",
  "src/physics/tuning.ts",
  "src/physics/vector.ts",
  "src/worn/balance.ts",
  "src/worn/places.ts",
  "src/worn/surfaces.ts",
];

/** What a file says to the machine: not its comments, nor where it imports from. A shape is not settled again for a word put right. */
const saysOf = (path) =>
  readFileSync(path, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/from "[^"]*"/g, 'from ""')
    .replace(/\s+/g, " ");

export const physicsNow = () => {
  const hash = createHash("sha256");
  for (const path of physicsFiles) hash.update(saysOf(path)).update("\n");
  return hash.digest("hex");
};

/** What names the shape of a size's knitting, on the body with this chest. */
export const shapeNamer = async (load) => {
  const { topologyOf } = await load("/src/physics/topology.ts");
  const physics = physicsNow();
  return (knitting, { stitchesPer10cm }, chest) =>
    createHash("sha256")
      .update(physics)
      .update(readFileSync(bodyPath(chest)))
      .update(JSON.stringify([stitchesPer10cm, topologyOf(knitting)]))
      .digest("hex")
      .slice(0, 12);
};

/** A name from what is named: twelve hex digits of its hash. An edition's, from its knitting (see editions.mjs). */
export const nameOf = (named) => createHash("sha256").update(named).digest("hex").slice(0, 12);

export const shapePath = (name) => `${shapesDir}/${name}.bin`;
export const sizeKey = (design, size) => `${design}--${size}`;

export const readShapes = () => (existsSync(shapesFile) ? JSON.parse(readFileSync(shapesFile, "utf8")) : {});
export const writeShapes = (shapes) =>
  writeFileSync(shapesFile, `${JSON.stringify(Object.fromEntries(Object.keys(shapes).sort().map((key) => [key, shapes[key]])), null, 1)}\n`);

/** Shapes no size has any longer. Returns those removed. */
export const pruneShapes = (shapes) => {
  if (!existsSync(shapesDir)) return [];
  const kept = new Set(Object.values(shapes).map((name) => `${name}.bin`));
  const gone = readdirSync(shapesDir).filter((file) => !kept.has(file));
  for (const file of gone) rmSync(`${shapesDir}/${file}`);
  return gone;
};
