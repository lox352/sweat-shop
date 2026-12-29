import { type Stitch, isFabric } from "./Stitch";

/**
 * Where to catch the yarns carried behind the work: the stitches, in rounds
 * of more than one yarn, as which a float longer than `longest` is caught -
 * the other yarn twisted round the working one as that stitch is knitted, so
 * no stretch of it hangs free for more than `longest` stitches. A float is
 * caught as evenly along it as it divides, never at its first stitch or its
 * last, and a stitch along in every other round, so that catches in rounds
 * one above the other do not line up and show through.
 *
 * In a round of three yarns or more, one can be carried a long way behind
 * short runs of the others. Asked to follow `every` yarn, as a design in four
 * or more is (see the compiler's everyYarn), each of them is followed round as well: where it
 * is neither knitted nor caught for more than `longest` stitches, it is caught
 * along the way, inside a run of whatever is being knitted there where one is
 * near. Catching at a stitch catches every yarn that is behind it.
 *
 * So too along a short row, which is worked there and back and not round: a
 * yarn hangs between one stitch of it and the next, and not from the row's
 * end to its beginning. A design in three yarns or fewer has none stranded.
 */
export const floatCatches = (stitches: Stitch[], rounds: number[][], kinds: string[], { longest = 7, every = false } = {}): number[] => {
  const out: number[] = [];
  rounds.forEach((round, index) => {
    const closed = kinds[index] === "round";
    if (!closed && !every) return;
    const fabric = round.filter((id) => isFabric(stitches[id]));
    const slots = fabric.map((id) => stitches[id].slot);
    if (new Set(slots).size < 2) return;
    const n = slots.length;
    // From a change of yarn, so that no run is cut by where the round begins.
    const start = closed ? slots.findIndex((slot, k) => slot !== slots[(k + n - 1) % n]) : 0;
    const caught = new Set<number>();
    for (let step = 0; step < n; ) {
      let length = 1;
      while (step + length < n && slots[(start + step + length) % n] === slots[(start + step) % n]) length++;
      // Along a row another yarn hangs behind this only where it is knitted both sides of it.
      const after = new Set(slots.slice(step + length));
      const hangs = closed || slots.slice(0, step).some((slot) => slot !== slots[(start + step) % n] && after.has(slot));
      if (length > longest && hangs) {
        const catches = Math.ceil(length / longest) - 1;
        for (let k = 1; k <= catches; k++) {
          const along = Math.min(length - 2, Math.max(1, Math.round((length * k) / (catches + 1)) - 1 + (index % 2)));
          caught.add((start + step + along) % n);
        }
      }
      step += length;
    }
    const yarns = [...new Set(slots)].sort();
    const inside = (at: number) => (closed || (at > 0 && at < n - 1)) && slots[at] === slots[(at + 1) % n] && slots[at] === slots[(at + n - 1) % n];
    for (const yarn of every && yarns.length > 2 ? yarns : []) {
      const held = (at: number) => slots[at] === yarn || caught.has(at);
      const from = slots.indexOf(yarn);
      const ends = closed ? n : slots.lastIndexOf(yarn) - from;
      for (let step = 1; step < ends; ) {
        if (held((from + step) % n)) {
          step++;
          continue;
        }
        let length = 1;
        while (step + length < ends && !held((from + step + length) % n)) length++;
        const catches = length > longest ? Math.ceil(length / longest) - 1 : 0;
        for (let k = 1; k <= catches; k++) {
          const along = Math.min(length - 1, Math.round((length * k) / (catches + 1)) - 1 + (index % 2));
          const near = [0, -1, 1].map((d) => along + d).filter((a) => a >= 0 && a < length).map((a) => (from + step + a) % n);
          caught.add(near.find(inside) ?? near[0]);
        }
        step += length;
      }
    }
    for (const at of caught) out.push(fabric[at]);
  });
  return out;
};
