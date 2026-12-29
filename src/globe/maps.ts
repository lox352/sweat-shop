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
 * is published, with shapes kept and each place on it once.
 *
 * By the maps of shapes and of sizes a sleeve shows again what the body's
 * side has, its share of the map cut down the underarm, where the two ends
 * meet in a `seam`. With sizes kept `once`, each place is on the jumper once
 * instead: that is worked out from the knitting, as the published is, and
 * wants none of these (see latitudes). Once, but for a strip either side of
 * each cut, where the underarm's stitches carry on from the ones beside them.
 *
 * Without a seam, a sleeve's map is folded back on itself under the arm. That
 * was offered once and is no longer, but a jumper laid so is still made again
 * as it was.
 */
export interface Laying {
  map?: MapId;
  seam?: true;
  once?: true;
}

/** Whether a map is one whose sleeves show the body's sides again, or needn't. */
export const canRepeat = (map: MapId): boolean => map !== "chest";
/** What a jumper is laid by, the published way being shapes kept too. */
export const mapOf = ({ map }: Laying): MapId => map ?? "shapes";
/** Whether some places are on it twice, on the body and on a sleeve. */
export const isTwice = ({ map, once }: Laying): boolean => map !== undefined && canRepeat(map) && !once;
/** Whether it is laid by one of a size's maps, which have to be fetched. */
export const wantsMaps = ({ map, once }: Laying): boolean => map !== undefined && !once;
/** A way of laying it, as it is chosen: every part of it said, to be put over another. */
export const layingBy = (map: MapId, twice: boolean): { map: MapId | undefined; seam: true | undefined; once: true | undefined } => ({
  map: map === "shapes" && !twice ? undefined : map,
  seam: canRepeat(map) && twice ? true : undefined,
  once: map === "sizes" && !twice ? true : undefined,
});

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
