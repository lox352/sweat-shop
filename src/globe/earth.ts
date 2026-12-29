import text from "./earth.txt?raw";

/**
 * The Earth in the four yarns it is knitted in, a cell to a third of a
 * degree: sea, land, ice and desert. earth.txt is jumpers.whichlooklike.earth's
 * own, made from the raster of the hat site before it: a row of runs a line, a
 * letter and a count, from 90N and 180W.
 */
export const Yarn = { Sea: 0, Land: 1, Ice: 2, Desert: 3 } as const;
export type Yarn = (typeof Yarn)[keyof typeof Yarn];

export const WIDTH = 1080;
export const HEIGHT = 540;

const decode = (source: string): Uint8Array => {
  const cells = new Uint8Array(WIDTH * HEIGHT);
  const rows = source.trim().split("\n");
  if (rows.length !== HEIGHT) throw new Error(`the Earth has ${rows.length} rows, not ${HEIGHT}`);
  rows.forEach((row, y) => {
    let x = 0;
    for (const [, letter, count] of row.matchAll(/([OLIS])(\d*)/g)) {
      const n = count ? Number(count) : 1;
      cells.fill("OLIS".indexOf(letter), y * WIDTH + x, y * WIDTH + x + n);
      x += n;
    }
    if (x !== WIDTH) throw new Error(`row ${y} of the Earth is ${x} cells, not ${WIDTH}`);
  });
  return cells;
};

/** The latitude and the longitude of the middle of a cell. */
const latOf = (y: number) => 90 - ((y + 0.5) * 180) / HEIGHT;
const lonOf = (x: number) => -180 + ((x + 0.5) * 360) / WIDTH;

/**
 * Where the deserts end and the ice begins, the same either side of the
 * equator: 54N crosses England just north of York, 54S Tierra del Fuego. The
 * raster's own deserts end there in the north - the Kazakh steppe's reach to
 * 54N and no further - and what it has as desert beyond is ice and snow taken
 * for bare ground, in Scotland's mountains, across northern Canada and
 * Siberia, on South Georgia.
 */
const DESERT_EDGE = 54;
/** South of this, Antarctica and its islands: nothing but ice and sea. */
const ANTARCTICA = 60;

/**
 * The poles put right. Bare ground beyond DESERT_EDGE is ice. Nearer the
 * equator there is none: the odd cell of it the raster has there - salt flats
 * in the Sahara, the glaciers of Tibet - would be a single white stitch on a
 * desert or a mountain range, and is knitted in what is round it most. And
 * Antarctica is all ice, its dry valleys and the islands off its peninsula too.
 */
const polar = (cells: Uint8Array): Uint8Array => {
  const out = cells.slice();
  for (let y = 0; y < HEIGHT; y++) {
    const lat = latOf(y);
    for (let x = 0; x < WIDTH; x++) {
      const at = y * WIDTH + x;
      const yarn = cells[at];
      if (lat < -ANTARCTICA) {
        if (yarn === Yarn.Land || yarn === Yarn.Desert) out[at] = Yarn.Ice;
      } else if (Math.abs(lat) >= DESERT_EDGE) {
        if (yarn === Yarn.Desert) out[at] = Yarn.Ice;
      } else if (yarn === Yarn.Ice) out[at] = commonestRound(cells, x, y);
    }
  }
  return out;
};

/** The commonest yarn but ice round a cell, in the nearest ring of cells that has any. */
const commonestRound = (cells: Uint8Array, x: number, y: number): Yarn => {
  for (let r = 1; r < 30; r++) {
    const count = [0, 0, 0, 0];
    for (let dy = -r; dy <= r; dy++) {
      if (y + dy < 0 || y + dy >= HEIGHT) continue;
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const yarn = cells[(y + dy) * WIDTH + ((((x + dx) % WIDTH) + WIDTH) % WIDTH)];
        if (yarn !== Yarn.Ice) count[yarn]++;
      }
    }
    const most = Math.max(...count);
    if (most > 0) return count.indexOf(most) as Yarn;
  }
  return Yarn.Land;
};

/** A table of latitudes by longitude, read between its entries. */
const byLongitude = (table: [number, number][]) => (lon: number) => {
  const i = table.findIndex(([at]) => at >= lon);
  if (i <= 0) return table[0][1];
  const [[a, la], [b, lb]] = [table[i - 1], table[i]];
  return la + ((lon - a) / (b - a)) * (lb - la);
};

/*
 * The sea ice at the poles, roughly where it lies at the end of summer, at its
 * least: the Arctic's pack from the Fram Strait round to the Beaufort Sea,
 * with the channels of the Canadian islands and the current down east
 * Greenland; and round Antarctica, the pack left in the Weddell Sea and along
 * the coast. Drawn by hand from the median extent of recent decades, a few
 * degrees of longitude at a time.
 */
const arcticEdge = byLongitude([
  [-180, 74], [-150, 73], [-120, 72], [-90, 72], [-70, 77], [-40, 72], [-15, 78],
  [0, 80], [20, 81], [45, 81], [70, 80], [100, 79], [130, 77], [160, 75], [180, 74],
]);
const antarcticEdge = byLongitude([
  [-180, -71], [-120, -70], [-60, -65], [-40, -66], [-20, -69], [0, -69], [60, -66], [120, -65], [180, -71],
]);

const isNewZealand = (lat: number, lon: number) => lat > -50 && lat < -34 && lon > 165 && lon < 180;

/** What is on the map, where a knitter has a say in it. */
export interface OnTheMap {
  /** The sea ice at the poles, as well as the ice on land. */
  seaIce: boolean;
  /** New Zealand, which many a map leaves off. */
  newZealand: boolean;
}

let land: Uint8Array | undefined;
const made = new Map<string, Uint8Array>();

/** The Earth's cells, each the yarn it is knitted in: a row at a time from 90N, each from 180W. */
export const earthCells = ({ seaIce, newZealand }: OnTheMap): Uint8Array => {
  const key = `${seaIce} ${newZealand}`;
  const found = made.get(key);
  if (found) return found;
  const out = (land ??= polar(decode(text))).slice();
  for (let y = 0; y < HEIGHT; y++) {
    const lat = latOf(y);
    for (let x = 0; x < WIDTH; x++) {
      const lon = lonOf(x);
      const at = y * WIDTH + x;
      if (!newZealand && isNewZealand(lat, lon)) out[at] = Yarn.Sea;
      else if (seaIce && out[at] === Yarn.Sea && (lat > arcticEdge(lon) || lat < antarcticEdge(lon))) out[at] = Yarn.Ice;
    }
  }
  made.set(key, out);
  return out;
};
