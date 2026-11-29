import { type Stitch, worksInto } from "../../pattern/Stitch";
import type { ChartLayout } from "../../reading/layout";
import { type Break, sideBySide } from "./breaks";
import { type ColumnMap, type RowIndex, type RowMap, columnsWhere, everyColumn, everyRow, rowsWhere } from "./column-window";
import { type Places, columnPlaces, rowPlaces } from "./line-places";

/**
 * The chart hung from a place.
 *
 * A chart closed up is a different width at different heights, and a
 * different height at different widths, so a scroll alone cannot say where
 * the box is on it: the same scroll shows one thing reached one way and
 * another reached another, and a trip there and back need not end where it
 * began. So where the box is, is kept as a place: the point of the chart
 * opened out - every row and column showing - that stands under the middle
 * of the box. It is in a line, some part of the way across it, whether or
 * not that line shows; closed up around it, a block of lines closes onto it
 * from both sides, and opens again the same way.
 *
 * Everything the box shows is worked out from the place alone, never from
 * what it showed before:
 *
 * - Which lines show (see PlaceChart.screen). A row or a column takes room
 *   only while it has a stitch on screen, or while closing it would bring
 *   nothing together: it closes when it has none and, in some line that
 *   crosses it on screen, stands between two stitches that the knitting has
 *   side by side - a column not yet made between two worked one after the
 *   other, a short row a column of stitches passes straight through - or
 *   between two that only the chart keeps apart, where it is torn (see
 *   breaks) or lays one piece beside another. Past the end of a row, or
 *   across the stretch a short row is not worked over, there is nothing to
 *   bring together, and the paper stays.
 * - Where the box is on them (see boxFor): the place under its middle, but
 *   towards an end of the chart the place stands nearer that edge of the box,
 *   and at the end, at it - so the box never shows past the chart's edge, and
 *   lines opening and closing at an end leave that end where it is.
 *
 * And a drag moves the place (see dragged): along the lines as they are
 * drawn under it, a stitch for a stitch, so the chart follows the finger;
 * what opens or closes for it does so about the place. Each line the place
 * crosses has a length of its own to drag across, worked out for that line
 * alone, so a drag undone is undone exactly, however it is broken up into
 * frames: there and back by the same way ends where it began. By another way
 * it need not - no chart that closes up and follows the finger can do that.
 */

/** A place along one way: the line it is in, and what part of the way across it, from its leading edge. Line 0 and the one past the last are the room the box has past the chart's far and leading edges. */
export interface Along {
  line: number;
  part: number;
}

export interface Place {
  column: Along;
  row: Along;
}

/** One way across the box: its length, how far it goes before the chart's leading edge and past its far one, and which edge a chart too short to scroll keeps - 1 for the far one. */
export interface Span {
  size: number;
  near: number;
  far: number;
  home: number;
}

/** The box the chart is seen through: a stitch's size in it, and its span each way. */
export interface Box {
  cell: number;
  across: Span;
  down: Span;
}

/** What the box shows from a place: the lines showing, where each goes, and how many stitches are on screen. */
export interface Screen {
  columns: ColumnMap;
  rows: RowMap;
  across: Places;
  down: Places;
  stitches: number;
}

/** A run of lines closed up with no room between drags as this many pixels, so that every place in it is somewhere: far less than can be seen. */
const fold = 0.05;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/**
 * How much faster than the box the place goes along the chart, towards an
 * end: the place stands at the box's edge at an end of the chart and under
 * its middle half a box in, so it has half a box further to go than the box
 * has - or, on a chart the box can scroll less than its own length along,
 * all the way across the box while the box goes all the way along.
 */
const haste = (size: number, range: number) => Math.max(1, size / range);

/** How far across the box the place stands, for a box `box` of the way along its `range`. */
const standsAt = (box: number, size: number, range: number) => {
  const k = haste(size, range);
  return Math.min(Math.max(size / 2, size - k * (range - box)), k * box);
};

/** How far along the place is, for a box `box` along: from nought to the range and the box's own length. */
const placeAlong = (box: number, size: number, range: number) => box + standsAt(box, size, range);

/** And the box, for a place `place` along: the other way. */
const boxAlong = (place: number, size: number, range: number) => {
  const k = haste(size, range);
  const first = Math.min(size / (2 * k), range / 2);
  const last = range - first;
  const at = clamp(place, 0, range + size);
  if (at <= (1 + k) * first) return at / (1 + k);
  if (at <= last + size / 2) return at - size / 2;
  return (at - size + k * range) / (1 + k);
};

/** How far the box can go along lines `total` long. */
const rangeOf = (total: number, span: Span) => total + span.near + span.far - span.size;

/**
 * Where the box shows the chart from - its leading edge, along lines `total`
 * long, from the chart's own - for the place `at` along them. A chart the
 * box can't be scrolled along keeps the edge it is scrolled from.
 */
export const boxFor = (at: number, total: number, span: Span): number => {
  const range = rangeOf(total, span);
  if (range <= 2) return span.home ? total + span.far - span.size : -span.near;
  return boxAlong(at + span.near, span.size, range) - span.near;
};

/** The run of lines closed up that `line` is in, from its first - the highest numbered, which leads - to its last; and where the gap they stand in begins and ends. */
const runOf = (places: Places, line: number) => {
  const lines = places.start.length - 2;
  let [first, last] = [line, line];
  while (first < lines && places.size[first + 1] <= 0) first++;
  while (last > 1 && places.size[last - 1] <= 0) last--;
  return { first, last, from: places.start[line], to: places.start[last - 1] };
};

/** Where a place is along lines laid out `places`: across the line it is in, or, in a line closed up, as far across the gap its run stands in - which may be no room at all. */
export const coordOf = (places: Places, at: Along, span: Span): number => {
  const lines = places.start.length - 2;
  if (at.line > lines) return (at.part - 1) * span.near;
  if (at.line < 1) return places.start[0] + at.part * span.far;
  if (places.size[at.line] > 0) return places.start[at.line] + at.part * places.size[at.line];
  const run = runOf(places, at.line);
  return run.from + ((run.first - at.line + at.part) / (run.first - run.last + 1)) * (run.to - run.from);
};

/**
 * And the place at a point `at` along them. A point where lines are closed
 * up with no room between is taken to be in the line showing just after
 * them, at its leading edge: which of the lines closed up it was in cannot
 * be told from where it is.
 */
export const alongAt = (places: Places, at: number, span: Span): Along => {
  const { start, size } = places;
  const lines = start.length - 2;
  if (at < 0) return span.near > 0 ? { line: lines + 1, part: clamp(at / span.near + 1, 0, 1) } : { line: lines + 1, part: 1 };
  if (at >= start[0]) return { line: 0, part: span.far > 0 ? clamp((at - start[0]) / span.far, 0, 1) : 0 };
  // Lines' starts only fall as the lines go on: of those starting at or before the point, the first.
  let [low, high] = [1, lines + 1];
  while (low < high) {
    const mid = (low + high) >> 1;
    if (start[mid] <= at) high = mid;
    else low = mid + 1;
  }
  if (low > lines) return { line: lines + 1, part: 1 };
  if (size[low] > 0) return { line: low, part: clamp((at - start[low]) / size[low], 0, 1) };
  const run = runOf(places, low);
  const across = ((at - run.from) / (run.to - run.from)) * (run.first - run.last + 1);
  const into = Math.min(run.first - run.last, Math.floor(across));
  return { line: run.first - into, part: clamp(across - into, 0, 1) };
};

/** The place under a box that shows the chart from `from` along lines laid out `places`: where it stands in the box (see boxFor), the other way. */
export const placeUnder = (places: Places, from: number, span: Span): Along => {
  const range = rangeOf(places.start[0], span);
  if (range <= 2) return alongAt(places, from + span.size / 2, span);
  return alongAt(places, placeAlong(clamp(from + span.near, 0, range), span.size, range) - span.near, span);
};

/** Every bit set in a word, counted. */
const bitsIn = (word: number) => {
  let v = word - ((word >>> 1) & 0x55555555);
  v = (v & 0x33333333) + ((v >>> 2) & 0x33333333);
  return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
};

const sameFlags = (a: Uint8Array, b: Uint8Array) => {
  for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return false;
  return true;
};

const hashOf = (flags: Uint8Array, seed: number) => {
  let hash = seed;
  for (let k = 0; k < flags.length; k++) hash = Math.imul(hash ^ flags[k], 16777619);
  return hash >>> 0;
};

/**
 * A chart, as places on it are worked out: which cells have a stitch, and
 * which empty ones a line may close for. Made once for a chart; the screens
 * asked of it are kept, for the box they were asked for.
 */
export class PlaceChart {
  readonly columns: number;
  readonly rows: number;
  private readonly breaks: Break[];
  /** For each row, the columns it has a stitch in, a bit each; and those a column may close for there. */
  private readonly across: number;
  private readonly stitchIn: Uint32Array;
  private readonly joinIn: Uint32Array;
  /** And for each column, the rows. */
  private readonly down: number;
  private readonly stitchUp: Uint32Array;
  private readonly joinUp: Uint32Array;
  private kept = new Map<number, Screen>();
  private keptFor?: Box;
  private opened?: { cell: number; across: Places; down: Places };
  private whole?: { cell: number; screen: Screen };

  /** `closing` up the lines the box has no need of where it is; or, not, every line showing wherever it is. */
  constructor(
    scene: { layout: ChartLayout; index: RowIndex; stitches: Stitch[]; breaks: Break[] },
    private readonly closing = true,
  ) {
    const { layout, index, stitches } = scene;
    this.columns = layout.columns;
    this.rows = layout.rows;
    this.breaks = scene.breaks;
    this.across = (this.columns + 2 + 31) >> 5;
    this.down = (this.rows + 2 + 31) >> 5;
    this.stitchIn = new Uint32Array((this.rows + 2) * this.across);
    this.joinIn = new Uint32Array((this.rows + 2) * this.across);
    this.stitchUp = new Uint32Array((this.columns + 2) * this.down);
    this.joinUp = new Uint32Array((this.columns + 2) * this.down);
    const set = (bits: Uint32Array, words: number, line: number, at: number) => {
      bits[line * words + (at >> 5)] |= 1 << (at & 31);
    };
    const upColumn: [number, number][][] = Array.from({ length: this.columns + 2 }, () => []);
    for (let row = 1; row <= this.rows; row++) {
      for (let k = index.start[row]; k < index.start[row + 1]; k++) {
        const column = index.column[k];
        set(this.stitchIn, this.across, row, column);
        set(this.stitchUp, this.down, column, row);
        upColumn[column].push([row, index.id[k]]);
        if (k + 1 === index.start[row + 1] || index.column[k + 1] - column <= 1) continue;
        /*
         * The columns between two stitches of a row. Closing them brings
         * together two worked one after the other, which is as the knitting
         * has them; or two the chart alone keeps apart - of different
         * pieces, or with what is worked between them left out of it - which
         * stand side by side as they do when nothing is between them, torn
         * where the chart is torn. Between a round's own two ends, as a
         * short row's are, they are where the round is not worked: nothing
         * there to bring together.
         */
        if (sideBySide(stitches, layout, index.id[k], index.id[k + 1]).are === "ends") continue;
        for (let between = column + 1; between < index.column[k + 1]; between++) set(this.joinIn, this.across, row, between);
      }
    }
    // And the rows between a stitch and the one worked into it: a column of stitches passing straight through.
    for (let column = 1; column <= this.columns; column++) {
      const up = upColumn[column];
      for (let k = 0; k + 1 < up.length; k++) {
        const [[low, below], [high, above]] = [up[k], up[k + 1]];
        if (high - low <= 1) continue;
        const stitch = stitches[above];
        if (!stitch || !(worksInto(stitch).includes(below) || stitch.from === below)) continue;
        for (let row = low + 1; row < high; row++) set(this.joinUp, this.down, column, row);
      }
    }
  }

  /** The chart opened out, every line showing, at a cell size. */
  open(cell: number): { across: Places; down: Places } {
    if (this.opened?.cell !== cell) {
      this.opened = { cell, across: columnPlaces(everyColumn(this.columns), cell, this.breaks), down: rowPlaces(everyRow(this.rows), cell) };
    }
    return this.opened;
  }

  /**
   * What the box shows with the place in the cell of `column` and `row` -
   * anywhere in it: the lines that show are the same throughout a cell, and
   * change only as the place goes from one to the next.
   *
   * What shows on screen decides which lines are open, and which lines are
   * open decides what is on screen, so it is settled by going round: the
   * lines that close for those on screen, the box laid over them, and again
   * until nothing changes. Now and then that can settle two ways - with a
   * band of rows closed, and so more rounds in view and their columns open,
   * or the other way about - so it is settled from each side, and where the
   * two differ the screen with more stitches on it is the one shown.
   */
  screen(column: number, row: number, box: Box): Screen {
    if (!this.closing) return this.everything(box.cell);
    const was = this.keptFor;
    const same = (a: Span, b: Span) => a.size === b.size && a.near === b.near && a.far === b.far && a.home === b.home;
    if (!was || was.cell !== box.cell || !same(was.across, box.across) || !same(was.down, box.down)) {
      this.kept.clear();
      this.keptFor = { cell: box.cell, across: { ...box.across }, down: { ...box.down } };
    }
    const key = column * (this.rows + 3) + row;
    let found = this.kept.get(key);
    if (!found) {
      if (this.kept.size > 8192) this.kept.clear();
      const rowsFirst = this.settled(column, row, box, true);
      const columnsFirst = this.settled(column, row, box, false);
      const alike = sameFlags(rowsFirst.columns.shows, columnsFirst.columns.shows) && sameFlags(rowsFirst.rows.shows, columnsFirst.rows.shows);
      found = alike || rowsFirst.stitches >= columnsFirst.stitches ? rowsFirst : columnsFirst;
      this.kept.set(key, found);
    }
    return found;
  }

  /** What the box shows of a chart not closed up, wherever it is: every line. */
  private everything(cell: number): Screen {
    if (this.whole?.cell !== cell) {
      const { across, down } = this.open(cell);
      this.whole = { cell, screen: { columns: everyColumn(this.columns), rows: everyRow(this.rows), across, down, stitches: 0 } };
    }
    return this.whole.screen;
  }

  /** The lines of `places` any part of which the box shows, with the place anywhere in `line`. */
  private showing(places: Places, line: number, span: Span): Uint8Array {
    const total = places.start[0];
    const a = boxFor(coordOf(places, { line, part: 0 }, span), total, span);
    const b = boxFor(coordOf(places, { line, part: 1 }, span), total, span);
    const [from, to] = [Math.min(a, b), Math.max(a, b) + span.size];
    const on = new Uint8Array(places.start.length);
    for (let k = 1; k < on.length - 1; k++) {
      if (places.size[k] > 0 && places.start[k] < to && places.start[k] + places.size[k] > from) on[k] = 1;
    }
    return on;
  }

  /**
   * Settled from one side: with every row taken to be on screen to begin
   * with, or every column. Should it go round and round - a line closing
   * brings something into view that opens it again - a line that has had to
   * open again from then on stays open, which ends it.
   */
  private settled(column: number, row: number, box: Box, rowsFirst: boolean): Screen {
    const { cell } = box;
    const opened = this.open(cell);
    let rowsOn = this.showing(opened.down, row, box.down);
    let columnsOn = this.showing(opened.across, column, box.across);
    if (rowsFirst) rowsOn.fill(1, 1, this.rows + 1);
    else columnsOn.fill(1, 1, this.columns + 1);
    const stuck = { columns: new Uint8Array(this.columns + 2), rows: new Uint8Array(this.rows + 2) };
    let careful = false;
    const seen = new Set<string>();
    let was: { columns: Uint8Array; rows: Uint8Array } | undefined;
    let made!: Screen;
    for (let round = 0; round < 600; round++) {
      const columnShows = this.showsFor(rowsOn, this.rows, this.across, this.stitchIn, this.joinIn, this.columns, stuck.columns);
      const rowShows = this.showsFor(columnsOn, this.columns, this.down, this.stitchUp, this.joinUp, this.rows, stuck.rows);
      if (careful && was) {
        for (let k = 1; k <= this.columns; k++) if (columnShows[k] && !was.columns[k]) stuck.columns[k] = 1;
        for (let k = 1; k <= this.rows; k++) if (rowShows[k] && !was.rows[k]) stuck.rows[k] = 1;
      }
      was = { columns: columnShows, rows: rowShows };
      const columns = columnsWhere(this.columns, (k) => columnShows[k] === 1);
      const rows = rowsWhere(this.rows, (k) => rowShows[k] === 1);
      const across = columnPlaces(columns, cell, this.breaks);
      const down = rowPlaces(rows, cell);
      const columnsNow = this.showing(across, column, box.across);
      const rowsNow = this.showing(down, row, box.down);
      made = { columns, rows, across, down, stitches: 0 };
      const settled = sameFlags(columnsNow, columnsOn) && sameFlags(rowsNow, rowsOn);
      columnsOn = columnsNow;
      rowsOn = rowsNow;
      if (settled) break;
      const key = `${hashOf(columnsOn, 2166136261)}:${hashOf(rowsOn, 40503)}`;
      if (seen.has(key)) {
        careful = true;
        seen.clear();
      }
      seen.add(key);
    }
    // The stitches on screen: in the rows on it, those in the columns on it.
    const mask = new Uint32Array(this.across);
    for (let k = 1; k <= this.columns; k++) if (columnsOn[k]) mask[k >> 5] |= 1 << (k & 31);
    let stitches = 0;
    for (let k = 1; k <= this.rows; k++) {
      if (!rowsOn[k]) continue;
      for (let w = 0; w < this.across; w++) stitches += bitsIn(this.stitchIn[k * this.across + w] & mask[w]);
    }
    made.stitches = stitches;
    return made;
  }

  /**
   * Which of `count` lines show, for the crossing lines `on` on screen: those
   * with a stitch in one of them, and those no crossing line would have
   * closing bring anything together in. `words` to a crossing line's bits.
   */
  private showsFor(on: Uint8Array, crossing: number, words: number, stitch: Uint32Array, join: Uint32Array, count: number, stuck: Uint8Array): Uint8Array {
    const has = new Uint32Array(words);
    const joins = new Uint32Array(words);
    for (let line = 1; line <= crossing; line++) {
      if (!on[line]) continue;
      const from = line * words;
      for (let w = 0; w < words; w++) {
        has[w] |= stitch[from + w];
        joins[w] |= join[from + w];
      }
    }
    const shows = new Uint8Array(count + 2);
    for (let k = 1; k <= count; k++) {
      const bit = 1 << (k & 31);
      shows[k] = stuck[k] || has[k >> 5] & bit || !(joins[k >> 5] & bit) ? 1 : 0;
    }
    return shows;
  }
}

/** One way across a screen: its lines laid out, and the box's span. */
interface Way {
  places: Places;
  span: Span;
}

/**
 * A drag of `by` pixels along one way, with the place in the line it is in:
 * where it gets to in that line, or, coming to the line's end, the line
 * beyond and how much of the drag is left - the lines may show differently
 * from there (see dragged). The box goes a pixel for a pixel, and the place
 * with it as fast as it goes along the chart (see haste); at an end of the
 * chart the box stops, and the place with it. Across a line closed up with
 * no room, nothing moves, and the place crosses it in a part of a pixel.
 */
const step = (way: Way, at: Along, by: number): { at: Along; left: number; crossed: boolean } => {
  const { places, span } = way;
  const lines = places.start.length - 2;
  const total = places.start[0];
  const range = rangeOf(total, span);
  const stay = { at, left: 0, crossed: false };
  if (range <= 2 || by === 0) return stay;
  const forward = by > 0;
  const beyond = forward ? at.line - 1 : at.line + 1;
  const on = beyond >= 0 && beyond <= lines + 1;
  const over = { at: { line: beyond, part: forward ? 0 : 1 }, crossed: true };
  // The stretch of the chart, as drawn, that the line is.
  const from = coordOf(places, { line: at.line, part: 0 }, span);
  const to = coordOf(places, { line: at.line, part: 1 }, span);
  const box = boxAlong(from + at.part * (to - from) + span.near, span.size, range);
  if (to - from > 1e-9) {
    const next = clamp(box + by, 0, range);
    const reached = placeAlong(next, span.size, range) - span.near;
    if (on && (forward ? reached >= to : reached <= from)) {
      const used = boxAlong((forward ? to : from) + span.near, span.size, range) - box;
      return { ...over, left: by - used };
    }
    return { at: { line: at.line, part: clamp((reached - from) / (to - from), 0, 1) }, left: 0, crossed: false };
  }
  // No room: at an end of the chart nothing more can be dragged that way; elsewhere, its share of a fold.
  if (forward ? box >= range : box <= 0) return stay;
  if (!on) return stay;
  const inRoom = at.line < 1 || at.line > lines;
  const run = inRoom ? 1 : (() => {
    const { first, last } = runOf(places, at.line);
    return first - last + 1;
  })();
  const k = haste(span.size, range);
  const fast = box < Math.min(span.size / (2 * k), range / 2) || box > range - Math.min(span.size / (2 * k), range / 2) ? 1 + k : 1;
  const length = fold / run / fast;
  const need = (forward ? 1 - at.part : at.part) * length;
  if (Math.abs(by) < need) return { at: { line: at.line, part: at.part + by / length }, left: 0, crossed: false };
  return { ...over, left: by - Math.sign(by) * need };
};

/**
 * Where a drag of `dx` across and `dy` down, in pixels, takes a place: the
 * box moved that far, straight, the place going with it through the lines as
 * each cell it comes to has them. Each way goes on until it comes to its
 * line's end; whichever does first, the other has gone as much of its way by
 * then, and both go on from there with the lines as the new cell has them.
 * So the same drag ends in the same place however it is cut up into frames,
 * and a drag back the same way undoes it.
 */
export const dragged = (chart: PlaceChart, box: Box, from: Place, dx: number, dy: number): Place => {
  let place = from;
  let [rx, ry] = [dx, dy];
  for (let k = 0; k < 20000 && (rx !== 0 || ry !== 0); k++) {
    const screen = chart.screen(place.column.line, place.row.line, box);
    const across = { places: screen.across, span: box.across };
    const down = { places: screen.down, span: box.down };
    const x = step(across, place.column, rx);
    const y = step(down, place.row, ry);
    if (!x.crossed && !y.crossed) return { column: x.at, row: y.at };
    // The part of what is left that each got through before its line's end.
    const tx = x.crossed ? (rx - x.left) / rx : 1;
    const ty = y.crossed ? (ry - y.left) / ry : 1;
    const t = Math.min(tx, ty);
    place = {
      column: x.crossed && tx <= t ? x.at : rx !== 0 && t > 0 ? step(across, place.column, rx * t).at : place.column,
      row: y.crossed && ty <= t ? y.at : ry !== 0 && t > 0 ? step(down, place.row, ry * t).at : place.row,
    };
    rx = x.crossed && tx <= t ? x.left : rx * (1 - t);
    ry = y.crossed && ty <= t ? y.left : ry * (1 - t);
  }
  return place;
};

/**
 * The place to be at for the point `point` of the chart to stand `inBox` -
 * from the box's top left - or as near there as the box can be put: found by
 * going round, the lines that show there deciding where the place is among
 * them.
 */
export const placeFor = (chart: PlaceChart, box: Box, point: Place, inBox: { x: number; y: number }): Place => {
  let place = point;
  for (let k = 0; k < 12; k++) {
    const screen = chart.screen(place.column.line, place.row.line, box);
    const next = {
      column: placeUnder(screen.across, coordOf(screen.across, point.column, box.across) - inBox.x, box.across),
      row: placeUnder(screen.down, coordOf(screen.down, point.row, box.down) - inBox.y, box.down),
    };
    const settled = next.column.line === place.column.line && next.row.line === place.row.line;
    place = next;
    if (settled) break;
  }
  return place;
};
