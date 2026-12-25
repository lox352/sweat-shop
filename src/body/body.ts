/**
 * Someone to wear a sweater: their skin, which of it is what, and where
 * their arms run.
 *
 * In centimetres, y up from the notch at the top of the breastbone, the
 * front facing +z and the wearer's left hand at +x, the neck's middle on the
 * upright axis: the frame a settled sweater is in.
 *
 * It says nothing of what they wear. The physics settles a sweater on a body
 * (physics/touch) and the stage draws one under it (ui/model/BodyMesh), and
 * both read the one file, so a sweater lies on exactly the body it is seen
 * on.
 */
export type Point = [number, number, number];

export type Side = "left" | "right";

/** An arm's line, joint by joint. */
export interface Arm {
  shoulder: Point;
  elbow: Point;
  wrist: Point;
}

/** What part of the body a vertex is of, as the file numbers them. */
export const bodyParts = { trunk: 0, left: 1, right: 2, head: 3 } as const;

export interface Body {
  /** Three numbers a vertex. */
  vertices: Float32Array;
  /** Three vertices a triangle, facing out. The mesh is open at the knees, where it ends. */
  triangles: Uint16Array;
  /** Which part each vertex is of: see bodyParts. */
  parts: Uint8Array;
  arms: Record<Side, Arm>;
  /** How high the waist is. */
  waist: number;
}

/** The version of the files read now, written by scripts/wearers. */
const version = 1;

const padded = (bytes: number) => Math.ceil(bytes / 4) * 4;

/**
 * A body from its file: three whole numbers - the version, the vertices, the
 * triangles - then, each padded to four bytes, the landmarks and the vertices
 * in millimetres, each vertex's part, and the triangles. A few hundred
 * kilobytes, a third of that over the wire.
 */
export const readBody = (file: ArrayBuffer): Body => {
  const [found, vertexCount, triangleCount] = new Uint32Array(file, 0, 3);
  if (found !== version) throw new Error(`body file version ${found} is not one this site reads`);
  let at = 12;
  const take = <T>(bytes: number, read: (from: number) => T): T => {
    const out = read(at);
    at += padded(bytes);
    return out;
  };
  const landmarks = take(7 * 6, (from) => Array.from(new Int16Array(file, from, 21), (mm) => mm / 10));
  const vertices = take(vertexCount * 6, (from) => Float32Array.from(new Int16Array(file, from, vertexCount * 3), (mm) => mm / 10));
  const parts = take(vertexCount, (from) => new Uint8Array(file, from, vertexCount));
  const triangles = take(triangleCount * 6, (from) => new Uint16Array(file, from, triangleCount * 3));
  const point = (index: number) => landmarks.slice(index * 3, index * 3 + 3) as Point;
  const arm = (first: number): Arm => ({ shoulder: point(first), elbow: point(first + 1), wrist: point(first + 2) });
  return { vertices, triangles, parts, arms: { left: arm(0), right: arm(3) }, waist: point(6)[1] };
};
