/**
 * How a sweater hangs on somebody, apart from the stitches it is made of.
 *
 * Each piece is a surface: a grid of points in centimetres, in the frame of
 * the body it is worn on (see body/body), down the piece and round it. The
 * physics settles one knitting of a size, once; `surfacesOf` (surfaces) keeps
 * the shape it came to; and `lay` (lay) puts the stitches of any knitting of that size on
 * it - an edition the size has moved on from, the same sweater worked from
 * the bottom up, a pattern recalculated for a knitter's tension - in a few
 * hundredths of a second. So nothing is ever settled for the one knitter who
 * has it, and what draws a sweater need not know how its shape was found.
 */
export interface Surface {
  rows: number;
  cols: number;
  /** Four numbers a point, a row at a time: where it is, and how far it is clear of the skin. */
  points: Float32Array;
  /** How far round the knitting is at each row, in centimetres, its stitches laid flat. */
  around: number[];
  /** How far down the piece is, its rounds laid flat. */
  length: number;
  /** Where its short rows are, as shares of the way down it: between the whole rounds either side of them. None, where it has none. */
  short?: [number, number];
}

export type Worn = Record<string, Surface>;

/** How many numbers a point of a surface is. */
export const numbers = 4;

/** The version of the files written now. */
const version = 1;

/**
 * Surfaces as a file: a length, that many bytes of JSON saying what each is,
 * and their points one after another, sixteen bits a number, in tenths of a
 * millimetre.
 */
export const writeWorn = (worn: Worn): Uint8Array => {
  const about = Object.entries(worn).map(([piece, { rows, cols, around, length, short }]) => ({ piece, rows, cols, around, length, short }));
  const text = JSON.stringify({ version, pieces: about });
  const header = new TextEncoder().encode(text.padEnd(Math.ceil(text.length / 4) * 4));
  const points = Object.values(worn).map((surface) => Int16Array.from(surface.points, (value) => Math.round(value * 100)));
  const out = new Uint8Array(4 + header.length + points.reduce((sum, grid) => sum + grid.byteLength, 0));
  new Uint32Array(out.buffer, 0, 1)[0] = header.length;
  out.set(header, 4);
  let at = 4 + header.length;
  for (const grid of points) {
    out.set(new Uint8Array(grid.buffer), at);
    at += grid.byteLength;
  }
  return out;
};

export const readWorn = (file: ArrayBuffer): Worn => {
  const length = new Uint32Array(file, 0, 1)[0];
  const about = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, length))) as {
    version: number;
    pieces: (Omit<Surface, "points"> & { piece: string })[];
  };
  if (about.version !== version) throw new Error(`worn file version ${about.version} is not one this site reads`);
  let at = 4 + length;
  return Object.fromEntries(
    about.pieces.map(({ piece, ...surface }) => {
      const count = surface.rows * surface.cols * numbers;
      const points = Float32Array.from(new Int16Array(file, at, count), (value) => value / 100);
      at += count * 2;
      return [piece, { ...surface, points }];
    }),
  );
};
