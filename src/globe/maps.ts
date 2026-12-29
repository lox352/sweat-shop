/**
 * The other ways of laying a globe on a jumper: fitted to it as it hangs.
 *
 * The one a jumper is published with (see fabric) is worked out from the
 * knitting, round by round. These are not: each finds a place on the globe
 * for every stitch at once, on the jumper as it is worn, which is a second's
 * hard sums for each of them and needs the jumper hung on somebody first. So
 * they are worked out beforehand, as how each size hangs is, and what is kept
 * is not a place for every stitch but a small table: which way the jumper
 * looks at so far down each piece and so far round it. They change so little
 * from one stitch to the next that what is read between two places in the
 * table is within a stitch of what was worked out - and a jumper of the same
 * size at another tension, whose stitches are others, reads the same table.
 * See scripts/maps.mjs, which makes them.
 */
export type MapId = "shapes" | "sizes" | "chest";
export const mapIds: MapId[] = ["shapes", "sizes", "chest"];

/**
 * How a jumper's globe is laid: by one of these, or where it says none, as it
 * is published. And under the arms, where the ends of a sleeve's share of the
 * map meet: folded back on itself, or left to meet in a `seam`. That is the
 * choice of the two that carry the map on from the body to the sleeves; seen
 * from the chest, a sleeve has no ends.
 */
export interface Laying {
  map?: MapId;
  seam?: true;
}

/** Whether a map has two ways of meeting under the arms. */
export const hasSeam = (map?: MapId): boolean => map === "shapes" || map === "sizes";

/** Which way a piece looks, at places evenly down it, from its first plain round to its last, and round it: three numbers a place. */
export interface Table {
  rows: number;
  cols: number;
  dir: Float64Array;
}
export const mappedPieces = ["yoke", "body", "sleeve-right", "sleeve-left"];
export type Maps = Record<MapId, Record<string, Table>>;

const version = 1;
/**
 * A size's maps, as scripts/maps.mjs writes them: sixteen bits a number, the
 * version, the rows and the columns of a table and a nought, and then each
 * map's tables, a piece at a time.
 */
export const readMaps = (file: ArrayBuffer): Maps => {
  const all = new Int16Array(file);
  const [written, rows, cols] = all;
  const size = rows * cols * 3;
  if (written !== version || all.length !== 4 + mapIds.length * mappedPieces.length * size) throw new Error("these are not maps this site reads");
  let at = 4;
  const table = (): Table => ({ rows, cols, dir: Float64Array.from(all.subarray(at, (at += size)), (x) => x / 32767) });
  return Object.fromEntries(mapIds.map((map) => [map, Object.fromEntries(mappedPieces.map((piece) => [piece, table()]))])) as Maps;
};
