import { type Held, type RoundKind, beginning } from "../../pattern/rounds";
import { type SweaterStitches, type Twins, isSpacer, markSpacer } from "../../pattern/knitted";
import { type Stitch, isFabric, isMakeOne, secondLoop, seen, worksInto } from "../../pattern/Stitch";
import { type KindId, kinds } from "../../pattern/kinds";
import { type MarkerRound, markerRoutes } from "../../reading/marker-routes";
import { floatCatches } from "../../pattern/floats";

/**
 * The same sweater knitted the other way: from the cuffs and the hem up.
 *
 * Each sleeve is cast on at its cuff and knitted up to the underarm, and its
 * stitches put on hold; then the body, from its hem. The round that joins them
 * is the yoke's widest: it knits across the back and the front of the body and
 * the top of each sleeve onto one needle, leaving the underarms on hold, to be
 * grafted together once the rest is done. The yoke decreases from there to the
 * neck, the back of the neck is raised by short rows, and the neckband is
 * bound off in rib.
 *
 * Every stitch of it is a stitch of the sweater knitted from the top down,
 * where it is and in its yarn: its twin (see pattern/knitted's Twins). Each
 * round is a round of that one turned round - knitted the other way up, a
 * round goes the other way round the body - and each stitch is knitted into
 * the stitch that was knitted into its twin. So where the top down increases
 * this decreases, and where that decreases this increases, leaning as it did:
 *
 * - of a decrease's stitches, one is knitted into it and the others are made:
 *   a k2tog's first an M1R, an ssk's second an M1L. A sleeve that decreases
 *   "k1, k2tog, knit to the last 3, ssk, k1" increases "k1, M1L, knit to the
 *   last stitch, M1R, k1";
 * - a make-one is taken in by a decrease leaning the same way, of it and the
 *   stitch it leans to: an M1L by an ssk, a KFB's second loop by a k2tog with
 *   its first, a KBF's by an ssk. Where more lean to one stitch than one
 *   decrease can take, the stitch they lean to goes on to the next, which
 *   decreases too, the same way.
 *
 * But a decrease cannot be worked anywhere. Not in a short row, which turns at
 * a place of its own (see below); nor in a round with purls on the right side,
 * a rib's; nor in a cast-on. A make-one that would be taken in by one of those
 * is never made, and the stitch knitted into it from the top down is taken in
 * as though it were one, a round further on: so the yoke's last round
 * decreases straight to the neck's count, as a pattern knitted from the
 * bottom up does, where from the top down the first round out of the neckband
 * increases. A stitch beside one never made stands half way over it.
 *
 * The short rows are turned round with the rest: the first turning as far
 * past the middle of the back as the top down's first, and each after it
 * further, so they raise the back of the neck just as much. Each stitch of
 * them is twinned with the one as far up its column from the yoke, the column
 * knitted from the bottom up as it was from the top: see blockRows.
 *
 * The underarms are the one place the two knit differently. From the top
 * down, the body casts on stitches at each underarm and the sleeve picks up
 * out of them; from the bottom up, both pieces' stitches there are put on hold
 * in the joining round, and grafted, a pair a step, each to the one it was
 * cast on as or picked up out of. A sleeve that picks up more than its edge
 * has, out of the corners, has as many stitches taken in at the top of the
 * sleeve.
 *
 * Markers follow the stitches: one placed from the top down is taken off
 * where it was placed, and placed where it came off. A new beginning of the
 * round, which the top down knits on to at the divide, is knitted on to from
 * the other side of the body, before the joining round.
 */
export const bottomUp = (td: SweaterStitches): SweaterStitches => {
  const S = td.stitches;
  const count = S.length;
  const fabric = (id: number) => id > 0 && id < count && isFabric(S[id]);
  const fail = (why: string): never => {
    throw new Error(`turning the knitting over: ${why}`);
  };

  /* ------------------------------------------------ the top down, indexed */

  const roundOf = new Int32Array(count).fill(-1);
  const placeOf = new Int32Array(count).fill(-1);
  td.rounds.forEach((round, r) =>
    round.forEach((id, k) => {
      roundOf[id] = r;
      placeOf[id] = k;
    }),
  );
  // The stitch worked into each: what its twin is knitted into, from the bottom up.
  const childOf = new Int32Array(count).fill(-1);
  for (const stitch of S) {
    if (!fabric(stitch.id)) continue;
    for (const below of worksInto(stitch)) {
      if (childOf[below] >= 0) fail(`stitch ${below} is worked into twice`);
      childOf[below] = stitch.id;
    }
  }
  const fabricIndex = new Int32Array(count).fill(-1);
  let fabrics = 0;
  for (let id = 0; id < count; id++) if (fabric(id)) fabricIndex[id] = fabrics++;

  // The pieces, each a run of rounds: the yoke, the body, then the sleeves.
  const runs: { piece: string; rounds: number[] }[] = [];
  td.roundPieces.forEach((piece, r) => {
    const last = runs[runs.length - 1];
    if (last?.piece === piece) last.rounds.push(r);
    else runs.push({ piece, rounds: [r] });
  });
  if (new Set(runs.map((run) => run.piece)).size !== runs.length) fail("a piece is knitted in more than one run of rounds");
  const [yoke, body, ...sleeves] = runs;
  if (!yoke || !body || sleeves.length === 0) fail("a sweater knitted from the top down is a yoke, a body and sleeves");
  const runOf = new Map(runs.map((run) => [run.piece, run]));
  const divide = body.rounds[0];
  const lastYoke = yoke.rounds[yoke.rounds.length - 1];

  // Each sleeve's held stitches: the edge cast on in their place, and its pick-up round, which takes them up.
  interface Sleeve {
    run: { piece: string; rounds: number[] };
    held: Held;
    /** The stitches it picks up and keeps, each the one its edge stitch is grafted to from the bottom up, by that edge stitch. */
    graftTo: Map<number, number>;
  }
  const sleeveOf = new Map<string, Sleeve>();
  const edgeHolder = new Map<number, string>();
  for (const held of td.holds) {
    if (held.resumedAt === undefined) fail(`${held.holder} is never taken up again`);
    let at = held.resumedAt! + 1;
    while (at < count && !fabric(at)) at++;
    const run = runOf.get(S[at]?.piece);
    if (!run || run === yoke || run === body || roundOf[at] !== run.rounds[0]) fail(`${held.holder} begins no sleeve`);
    sleeveOf.set(run!.piece, { run: run!, held, graftTo: new Map() });
    for (const id of held.edge ?? []) edgeHolder.set(id, held.holder);
  }
  if (sleeveOf.size !== sleeves.length) fail("a sleeve is not begun from held stitches");

  // The cast-on passed over to close up the stitches after it: no part of the edge, and nothing is knitted into it.
  const passedOver = new Set<number>();
  for (const id of td.rounds[divide]) if (S[id].type === "castOn" && !edgeHolder.has(id) && childOf[id] < 0) passedOver.add(id);

  /*
   * A sleeve's pick-up round: the stitches picked up out of the edge, and its
   * held stitches knitted between them. Where it picks up more than one out
   * of an edge stitch - out of a corner - the one furthest from the held
   * stitches is the edge stitch's own, grafted to it from the bottom up; the
   * others, next to the held stitches, lean to it, and are taken in.
   */
  const keptPickUps = new Set<number>();
  const extras = new Map<number, 1 | -1>();
  for (const sleeve of sleeveOf.values()) {
    const round = td.rounds[sleeve.run.rounds[0]];
    const heldSet = new Set(sleeve.held.stitches);
    const knitted = round.filter((id) => worksInto(S[id]).some((below) => heldSet.has(below)));
    const first = placeOf[knitted[0]];
    const last = placeOf[knitted[knitted.length - 1]];
    const byEdge = new Map<number, number[]>();
    for (const id of round) {
      if (kinds[S[id].type].family !== "pickUp") continue;
      const from = S[id].from;
      if (from === undefined || !edgeHolder.has(from)) fail(`stitch ${id} is picked up out of nothing`);
      byEdge.set(from!, [...(byEdge.get(from!) ?? []), id]);
    }
    for (const [from, ids] of byEdge) {
      const before = placeOf[ids[0]] < first;
      if (!before && placeOf[ids[0]] <= last) fail(`stitch ${ids[0]} is picked up among the held stitches`);
      const kept = before ? ids[0] : ids[ids.length - 1];
      keptPickUps.add(kept);
      sleeve.graftTo.set(from, kept);
      for (const id of ids) if (id !== kept) extras.set(id, before ? -1 : 1);
    }
    for (const id of sleeve.held.edge ?? []) if (!sleeve.graftTo.has(id)) fail(`edge stitch ${id} has nothing picked up out of it`);
  }
  const heldUp = (id: number) => edgeHolder.has(id) || keptPickUps.has(id);

  // The short rows, and the rounds either side of them.
  const block = yoke.rounds.filter((r) => td.roundKinds[r] !== "round");
  const inBlock = new Set(block);
  if (block.some((r, k) => k > 0 && r !== block[k - 1] + 1)) fail("the short rows are not one run of rows");
  const before = block.length > 0 ? block[0] - 1 : -1;
  const after = block.length > 0 ? block[block.length - 1] + 1 : -1;
  if (block.length > 0 && (before < 1 || td.roundKinds[after] !== "round" || td.roundPieces[after] !== yoke.piece)) {
    fail("the short rows are not between two rounds of the yoke");
  }
  const nearBlock = (r: number) => inBlock.has(r) || r === after;

  /* -------------------------------------------- what each stitch is knitted into */

  /** Which way a stitch the top down makes out of nothing leans: to its neighbour after it or before it there, and the decrease that takes the two in. */
  interface Lean {
    to: 1 | -1;
    by?: "k2tog" | "ssk";
  }
  const dropped = new Uint8Array(count);
  const keptParent = new Int32Array(count).fill(-1);
  const madeOne = new Map<number, "m1" | "m1r">();
  const leans = new Map<number, Lean>();
  /** The stitches each takes in with its own, from the bottom up: which side of its own they are on there, and how far. */
  interface Taken {
    x: number;
    side: 1 | -1;
    distance: number;
    by?: "k2tog" | "ssk";
  }
  const takes = new Map<number, Taken[]>();

  /** Of a decrease's stitches, the one its stitch stands over: knitted into it from the bottom up. */
  const keepOf = (id: number, parents: number[], surviving: number[]): number => {
    const keep: Partial<Record<KindId, number>> = { k2tog: 1, p2tog: 1, ssk: 0, ssp: 0, s2kp: 1, s2pp: 1, sk2p: 0, p2sps: 0 };
    const wanted = parents[keep[S[id].type] ?? 0];
    return wanted !== undefined && !dropped[wanted] ? wanted : surviving[0];
  };

  const leanFor = (id: number, parents: number[]): Lean => {
    if (parents.length > 0) {
      const from = parents.find((parent) => leans.has(parent));
      return from === undefined ? fail(`stitch ${id} is knitted into nothing that is made`) : leans.get(from)!;
    }
    const extra = extras.get(id);
    if (extra !== undefined) return { to: extra };
    const stitch = S[id];
    if (isMakeOne(stitch)) {
      const previous = S[id - 1];
      if (secondLoop(stitch, previous)) return { to: -1, by: seen(previous) === "kbf" ? "ssk" : "k2tog" };
      return stitch.type === "m1r" ? { to: -1 } : { to: 1 };
    }
    return fail(`stitch ${id}, a ${stitch.type}, is worked into nothing`);
  };

  // A decrease worked in a round's twin: never in a short row, a rib, a cast-on or a bind-off.
  const decreasesIn = new Map<number, boolean>();
  const canDecrease = (r: number): boolean => {
    let can = decreasesIn.get(r);
    if (can === undefined) {
      can =
        r > 0 &&
        !inBlock.has(r) &&
        td.rounds[r].every((id) => {
          const family = kinds[S[id].type].family;
          const look = seen(S[id]);
          return family !== "bindOff" && look !== "p1" && look !== "p1tbl";
        });
      decreasesIn.set(r, can);
    }
    return can;
  };

  /**
   * The nearest stitch to one in its round that way, past any `skip`s, and
   * not past the beginning of the round: the decrease taking the two in is
   * worked across the marker otherwise, which the knitting goes round to
   * only at the end of the next round. One with none that way leans the other.
   */
  const neighbour = (id: number, lean: Lean, skip: (one: number) => boolean): { n: number; distance: number; lean: Lean } | undefined => {
    const round = td.rounds[roundOf[id]];
    for (const way of [lean.to, -lean.to as 1 | -1]) {
      for (let at = placeOf[id] + way, distance = 1; at >= 0 && at < round.length; at += way, distance++) {
        if (!skip(round[at])) return { n: round[at], distance, lean: way === lean.to ? lean : { to: way } };
      }
    }
    return undefined;
  };

  const take = (by: number, x: number, lean: Lean, distance: number) => {
    const list = takes.get(by) ?? [];
    list.push({ x, side: lean.to, distance, ...(lean.by ? { by: lean.by } : {}) });
    takes.set(by, list);
  };

  // The tops of columns of the short rows whose stitches under them are never made: taken in once every round is read, the short rows knitting each column in a row of its own.
  const columnTops: { x: number; parent: number; lean: Lean }[] = [];
  td.rounds.forEach((round, r) => {
    if (r === 0) return;
    const orphans = new Set<number>();
    for (const id of round) {
      if (heldUp(id)) continue;
      if (passedOver.has(id)) {
        dropped[id] = 1;
        continue;
      }
      const parents = worksInto(S[id]);
      const surviving = parents.filter((parent) => !dropped[parent]);
      if (surviving.length > 0) {
        const kept = keepOf(id, parents, surviving);
        keptParent[id] = kept;
        for (const parent of surviving) {
          if (parent === kept) continue;
          if (heldUp(parent)) fail(`held stitch ${parent} would be made`);
          madeOne.set(parent, parent < kept ? "m1r" : "m1");
        }
        continue;
      }
      leans.set(id, leanFor(id, parents));
      orphans.add(id);
    }
    for (const x of orphans) {
      const lean = leans.get(x)!;
      if (nearBlock(r)) {
        /*
         * At the top of a column of the short rows - from the bottom up - whose
         * stitch in the round under them was never made: taken in with the
         * next column's by that round's twin, as the short rows end.
         */
        const parent = worksInto(S[x])[0];
        if (parent !== undefined && roundOf[parent] === before) columnTops.push({ x, parent, lean });
        else dropped[x] = 1;
        continue;
      }
      const found = neighbour(x, lean, (one) => orphans.has(one) || !!dropped[one]);
      const by = found && keptParent[found.n];
      if (found && by !== undefined && by >= 0 && canDecrease(roundOf[by])) {
        leans.set(x, found.lean);
        take(by, x, found.lean, found.distance);
      } else dropped[x] = 1;
    }
  });
  for (const { x, parent, lean } of columnTops) {
    const found = neighbour(parent, lean, (one) => !!dropped[one]);
    const n = found ? childOf[found.n] : -1;
    if (!found || n < 0 || keptParent[n] !== found.n || !canDecrease(before)) fail(`the short rows' column over ${parent} cannot be taken in`);
    take(found!.n, x, found!.lean, found!.distance);
  }

  /*
   * Each round's twin, as it takes in what it takes: each stitch its own
   * and those leaning to it, in the order they are on the needle. Where one
   * would take more than two, the stitch at the end of its run nearest the
   * next goes on to that one, which decreases the same way, and so on along.
   */
  const targets = new Map<number, number[]>();
  const decrease = new Map<number, "k2tog" | "ssk" | "s2kp">();
  for (const r of new Set([...takes.keys()].map((id) => roundOf[id]))) {
    const above = [...td.rounds[r]].reverse().filter((id) => !dropped[id]);
    const below: number[] = [];
    const owner: number[] = [];
    const way = new Int8Array(above.length);
    const preferred: ("k2tog" | "ssk" | "s2kp" | undefined)[] = [];
    above.forEach((id, o) => {
      const own = childOf[id] >= 0 && keptParent[childOf[id]] === id ? childOf[id] : undefined;
      const taken = takes.get(id) ?? [];
      if (taken.length > 0 && own === undefined) fail(`stitch ${id} takes in stitches but is knitted into nothing of its own`);
      // One leaning to it from each side: the two taken in with it by a centred double decrease, which hands nothing on.
      const centred = new Set(taken.map((one) => one.side)).size > 1;
      if (centred && taken.length !== 2) fail(`more stitches lean to ${own} from both sides than one decrease takes in`);
      if (taken.length > 0 && !centred) way[o] = taken[0].side < 0 ? 1 : -1;
      preferred[o] = centred ? "s2kp" : taken.find((one) => one.by)?.by;
      const near = [...taken].sort((p, q) => p.distance - q.distance).map((one) => one.x);
      const run = centred
        ? [...taken].sort((p, q) => p.side - q.side).flatMap((one, k) => (k === 0 ? [one.x, own!] : [one.x]))
        : taken[0]?.side < 0
          ? [...near.reverse(), own!]
          : own === undefined
            ? []
            : [own, ...near];
      for (const x of run) {
        below.push(x);
        owner.push(o);
      }
    });
    const taken = new Int32Array(above.length);
    for (const o of owner) taken[o]++;
    const most = (o: number) => (preferred[o] === "s2kp" ? 3 : 2);
    for (let o = 0; o < above.length; o++) {
      for (let from = o; taken[from] > most(from); ) {
        const to = from + way[from];
        if (way[from] === 0 || to < 0 || to >= above.length) fail(`round ${r + 1}'s decreases run off the end of the round`);
        const j = way[from] > 0 ? owner.lastIndexOf(from) : owner.indexOf(from);
        owner[j] = to;
        taken[from]--;
        taken[to]++;
        if (!way[to]) way[to] = way[from];
        from = to;
      }
    }
    above.forEach((id, o) => {
      const mine = below.filter((_, j) => owner[j] === o);
      targets.set(id, mine);
      if (mine.length === 3 && preferred[o] === "s2kp") decrease.set(id, "s2kp");
      else if (mine.length === 2) decrease.set(id, preferred[o] === "s2kp" ? fail(`stitch ${id} would take in only two of three`) : (preferred[o] ?? (way[o] > 0 ? "k2tog" : "ssk")));
      else if (mine.length > 2) fail(`stitch ${id} would take in ${mine.length}`);
    });
  }
  const targetsOf = (id: number): number[] =>
    targets.get(id) ?? (childOf[id] >= 0 && keptParent[childOf[id]] === id ? [childOf[id]] : []);

  /* ------------------------------------------------------------ the markers */

  /*
   * Placed from the bottom up where each came off from the top down, in the
   * last round it was in; taken off where it was placed. One placed at the
   * start of a piece's second round - straight after its cast-on, or its
   * pick-up round - and never taken off goes on as its piece is begun, and
   * comes off with it.
   */
  type Step = Omit<Stitch, "id" | "links" | "slot" | "piece"> & Partial<Pick<Stitch, "links" | "slot">>;
  const stepsBefore = new Map<number, Step[]>();
  const stepsAfter = new Map<number, Step[]>();
  const afterJoin = new Map<string, Step[]>();
  const add = (map: Map<number, Step[]>, id: number, step: Step) => map.set(id, [...(map.get(id) ?? []), step]);
  const lastKept = (r: number) => [...td.rounds[r]].reverse().find((id) => !dropped[id]) ?? fail(`round ${r + 1} is all left out`);
  const firstKept = (r: number) => td.rounds[r].find((id) => !dropped[id]) ?? fail(`round ${r + 1} is all left out`);
  /** A step between the twins of two stitches side by side from the top down: before the first's, or after the second's. */
  const between = (step: Step, first: number, second: number) => {
    if (fabric(first) && !dropped[first] && roundOf[first] === roundOf[second]) add(stepsBefore, first, step);
    else if (fabric(second) && !dropped[second]) add(stepsAfter, second, step);
    else fail(`nowhere to put a marker for ${step.marker}`);
  };
  /*
   * Where a marker is in the last whole round before the one it comes off
   * in. Its route follows it round by round, but not across short rows,
   * which do not go all the way round: past them, a stitch is on the side of
   * the marker the foot of its column is, in the last round under them.
   */
  const footOf = (id: number | undefined): number | undefined => {
    let one = id;
    while (one !== undefined && roundOf[one] >= 0 && td.roundKinds[roundOf[one]] !== "round") one = worksInto(S[one])[0];
    return one;
  };
  const onThrough = (from: MarkerRound, off: number): MarkerRound => {
    let found = from;
    const r = roundOf[from.before];
    for (let k = r + 1; k < td.rounds.length && td.roundPieces[k] === td.roundPieces[r]; k++) {
      const round = td.rounds[k];
      if (off < round[round.length - 1]) break;
      if (td.roundKinds[k] !== "round") continue;
      const sides = round.map((id, j): boolean | undefined => {
        const into = worksInto(S[id])[0] ?? (j > 0 && secondLoop(S[id], S[round[j - 1]]) ? worksInto(S[round[j - 1]])[0] : undefined);
        const foot = footOf(into);
        return foot === undefined ? undefined : foot <= found.before;
      });
      let last = -1;
      for (let j = 0; j < round.length; j++) if (sides[j]) last = j;
      let first = last + 1;
      while (first < round.length && sides[first] === undefined) first++;
      if (last < 0 || first >= round.length || sides[first] !== false) break;
      found = { before: round[first - 1], after: round[first], start: round[0] };
    }
    return found;
  };

  for (const route of markerRoutes(td)) {
    const atStart = route.rounds.some((one) => one.atStart);
    let last = [...route.rounds].reverse().find((one) => !one.takenOff);
    if (!last) continue;
    if (!atStart && route.off !== undefined) last = onThrough(last, route.off);
    const place: Step = { type: "marker", marker: route.marker };
    if (route.off === undefined) {
      if (!atStart) fail(`${route.marker} is never taken off, part way round`);
      const piece = S[last.start].piece;
      afterJoin.set(piece, [...(afterJoin.get(piece) ?? []), place]);
    } else if (atStart) add(stepsBefore, lastKept(roundOf[last.start]), place);
    else between(place, last.before, last.after);
    const first = route.rounds[0];
    const off: Step = { type: "marker", marker: route.marker, removed: true };
    if (atStart) {
      const r = roundOf[first.start];
      const run = runOf.get(td.roundPieces[r])!;
      if (route.off === undefined && run.rounds[1] === r) continue;
      add(stepsAfter, firstKept(r), off);
    } else between(off, first.before, first.after);
  }

  /*
   * A new beginning of the round, knitted on to from the top down straight
   * after the divide: from the bottom up, the body's rounds begin where that
   * one did, and the round before the divide's knits on to where the top
   * down's began, to begin the yoke's there.
   */
  const begins = S.find((stitch) => stitch.type === "marker" && stitch.begins);
  let walk = -1;
  let newBeginning: string | undefined;
  if (begins) {
    walk = divide + 1;
    const label = td.roundLabels[walk] ?? "";
    // Placed in the divide, among the stitches cast on at an underarm, and knitted on to by a part round straight after it.
    let before = begins.id - 1;
    while (before > 0 && roundOf[before] < 0) before--;
    if (roundOf[before] !== divide || !td.rounds[walk] || td.rounds[walk].length >= td.rounds[divide].length) {
      fail(`${label}: a new beginning of the round is knitted on to only straight after the divide`);
    }
    newBeginning = begins.marker;
    const onTo = childOf[td.rounds[walk][0]];
    if (onTo < 0) fail("the stitches knitted on to the new beginning are knitted into nothing");
    add(stepsAfter, onTo, { type: "marker", marker: newBeginning, begins: true });
    add(stepsBefore, lastKept(walk), { type: "marker", marker: beginning, removed: true });
  }

  /* ---------------------------------------------------------- the knitting */

  const out: Stitch[] = [];
  const buOf = new Int32Array(count).fill(-1);
  const twinOf: number[] = [];
  const rounds: number[][] = [];
  const labels: string[] = [];
  const pieces: string[] = [];
  const roundKinds: RoundKind[] = [];
  const needleChanges: number[] = [];
  const holds: Held[] = [];
  let yarn: number | undefined;
  let piece = "";
  let needles: number | undefined;

  const push = (stitch: Omit<Stitch, "id">): Stitch => {
    const made: Stitch = { id: out.length, ...stitch };
    out.push(made);
    return made;
  };
  const step = (more: Step): Stitch => {
    const last = out[out.length - 1];
    return push({
      links: [],
      slot: last?.slot ?? "A",
      piece,
      ...(last?.width !== undefined ? { width: last.width } : {}),
      ...(last?.rise !== undefined ? { rise: last.rise } : {}),
      ...(needles !== undefined ? { needles } : {}),
      ...more,
    });
  };
  const knit = (twin: number, type: KindId, into: number[], more: Partial<Stitch> = {}): number => {
    const of = S[twin];
    const links = into.map((id) => (buOf[id] >= 0 ? buOf[id] : fail(`stitch ${twin} is knitted into ${id} before it is knitted`)));
    for (const one of stepsBefore.get(twin) ?? []) step(one);
    const made = push({
      links: yarn === undefined ? links : [...links, yarn],
      type,
      slot: of.slot,
      piece: of.piece,
      ...(of.width !== undefined ? { width: of.width } : {}),
      ...(of.rise !== undefined ? { rise: of.rise } : {}),
      ...(of.needles !== undefined ? { needles: of.needles } : {}),
      ...(of.bead ? { bead: of.bead } : {}),
      ...more,
    });
    if (isSpacer(of)) markSpacer(made);
    buOf[twin] = made.id;
    twinOf[made.id] = twin;
    yarn = made.id;
    for (const one of stepsAfter.get(twin) ?? []) step(one);
    return made.id;
  };
  const record = (made: number[], label: string, kind: RoundKind) => {
    rounds.push(made);
    labels.push(label);
    pieces.push(piece);
    roundKinds.push(kind);
  };
  /** A change of needles before a round, where it is knitted on others than the last. */
  const needlesFor = (first: number) => {
    const want = S[first].needles;
    if (want !== undefined && needles !== undefined && want !== needles && rounds.length > 0) {
      needles = want;
      step({ type: "needles", needles: want });
      needleChanges.push(rounds.length);
    }
    if (want !== undefined) needles = want;
  };

  /** What a stitch is from the bottom up, knitted into what it is. */
  const typeOf = (id: number, into: number[]): KindId => {
    if (roundOf[id] === 0) return out[buOf[into[0]]]?.type === "p1" ? "bindOffPurl" : "bindOff";
    if (into.length === 0) {
      if (kinds[S[id].type].family === "bindOff") return "castOn";
      return madeOne.get(id) ?? fail(`stitch ${id} is made out of nothing, and is no make-one`);
    }
    if (into.length === 1) {
      const look = seen(S[id]);
      return look === "p1" || look === "k1tbl" || look === "p1tbl" ? look : "k1";
    }
    if (into.length === 2 || into.length === 3) return decrease.get(id) ?? fail(`stitch ${id} decreases, but no way`);
    return fail(`stitch ${id} would take in ${into.length}`);
  };

  /** A round from the top down, knitted the other way round. */
  const roundUp = (r: number): number[] =>
    [...td.rounds[r]].reverse().filter((id) => !dropped[id]).map((id) => {
      const into = targetsOf(id);
      return knit(id, typeOf(id, into), into);
    });

  /** A piece begun with a cast-on of its own: its last round from the top down, bound off there, cast on here. */
  const castOn = (run: { piece: string; rounds: number[] }) => {
    piece = run.piece;
    yarn = undefined;
    const last = run.rounds[run.rounds.length - 1];
    if (td.rounds[last].some((id) => kinds[S[id].type].family !== "bindOff")) fail(`${run.piece} does not end bound off`);
    // Cast on with the needles its edge is knitted on: after the first piece, changed to, where the last ended on others - a cuff's or a hem's rib on the smaller.
    needlesFor(td.rounds[last][0]);
    if (out.length === 0) push({ links: [], type: "castOn", slot: S[lastKept(last)].slot, piece, ...(needles !== undefined ? { needles } : {}) });
    const made = roundUp(last);
    record(made, swapEnds(td.roundLabels[last]), "round");
    // Joined in the round: the first stitch cast on lifted over the last, as the top down's neck.
    out[made[0]].links = [made[made.length - 1]];
    step({ type: "join" });
    for (const one of afterJoin.get(run.piece) ?? []) step(one);
  };

  /** Each round of a piece from the top down but its last, the other way up, from the round before that to `to`. */
  const roundsDown = (run: { piece: string; rounds: number[] }, to: number, each?: (r: number, made: number[]) => void) => {
    for (let k = run.rounds.length - 2; k >= 0 && run.rounds[k] >= to; k--) {
      const r = run.rounds[k];
      needlesFor(lastKept(r));
      const made = roundUp(r);
      record(made, shapedLabel(td.roundLabels[r], made, out), "round");
      each?.(r, made);
    }
  };

  // Each sleeve, from its cuff up, its stitches put on hold at the top: its underarm and its top, on holders of their own.
  const tops = new Map<string, Held>();
  const underarms = new Map<string, Held>();
  for (const run of sleeves) {
    castOn(run);
    roundsDown(run, run.rounds[0]);
    const ring = rounds[rounds.length - 1];
    const parts: { at: number; stitches: number[] }[] = [];
    let top: { at: number; stitches: number[] } | undefined;
    for (let k = 0; k < ring.length; ) {
      const under = keptPickUps.has(twinOf[ring[k]]);
      let j = k;
      while (j < ring.length && keptPickUps.has(twinOf[ring[j]]) === under) j++;
      const run_ = ring.slice(k, j);
      let at = 0;
      for (const id of run_) at = step({ type: "hold", holder: under ? `${run.piece}-underarm` : run.piece, links: [id] }).id;
      if (under) parts.push({ at, stitches: run_ });
      else if (top) fail(`${run.piece}'s top is not all together`);
      else top = { at, stitches: run_ };
      k = j;
    }
    if (!top || parts.length === 0) fail(`${run.piece} has no underarm, or nothing to join`);
    const underarm: Held = { holder: `${run.piece}-underarm`, stitches: [...parts].reverse().flatMap((part) => part.stitches), parts, heldAt: parts[0].at };
    const held: Held = { holder: run.piece, stitches: top!.stitches, parts: [top!], heldAt: top!.at };
    holds.push(underarm, held);
    underarms.set(run.piece, underarm);
    tops.set(run.piece, held);
  }

  // The body, from its hem up, knitting on to where the yoke's rounds begin as it comes to the top.
  castOn(body);
  roundsDown(body, divide + 1);
  needlesFor(lastKept(divide));
  const bodyRing = roundUp(divide);
  record(bodyRing, shapedLabel(td.roundLabels[divide], bodyRing, out), "round");

  // The joining round: across the body, its underarms put on hold, and each sleeve's top taken up and knitted across.
  piece = yoke.piece;
  needlesFor(lastKept(lastYoke));
  const joined: number[] = [];
  let next = 0;
  const bodyUnderarms = new Map<string, Held>();
  const holdUnderarm = () => {
    const start = next;
    while (next < bodyRing.length && edgeHolder.has(twinOf[bodyRing[next]])) next++;
    if (next === start) return;
    const ids = bodyRing.slice(start, next);
    const sleeve = edgeHolder.get(twinOf[ids[0]])!;
    if (ids.some((id) => edgeHolder.get(twinOf[id]) !== sleeve)) fail("two underarms are side by side");
    const holder = `body-${sleeve.replace(/^sleeve-/, "")}-underarm`;
    let at = 0;
    for (const id of ids) at = step({ type: "hold", holder, links: [id] }).id;
    const held: Held = { holder, stitches: ids, parts: [{ at, stitches: ids }], heldAt: at };
    holds.push(held);
    bodyUnderarms.set(sleeve, held);
  };
  const fromSleeve = new Map<string, number>();
  for (const id of [...td.rounds[lastYoke]].reverse()) {
    if (dropped[id]) continue;
    const into = targetsOf(id);
    if (into.length === 0) fail(`the joining round's stitch ${id} is knitted into nothing`);
    const sleevePiece = S[into[0]].piece;
    for (const one of stepsBefore.get(id) ?? []) step(one);
    stepsBefore.delete(id);
    if (sleevePiece === body.piece) {
      while (bodyRing[next] !== buOf[into[0]]) {
        if (next >= bodyRing.length || !edgeHolder.has(twinOf[bodyRing[next]])) fail("the joining round knits into the body out of order");
        holdUnderarm();
      }
      next += into.length;
    } else {
      holdUnderarm();
      const held = tops.get(sleevePiece) ?? fail(`the joining round knits into ${sleevePiece}, which is not held`);
      if (held.resumedAt === undefined) {
        held.resumedAt = step({ type: "resume", holder: sleevePiece, count: held.stitches.length }).id;
        fromSleeve.set(sleevePiece, 0);
      }
      const at = fromSleeve.get(sleevePiece)!;
      if (into.some((one, k) => buOf[one] !== held.stitches[at + k])) fail(`the joining round knits into ${sleevePiece} out of order`);
      fromSleeve.set(sleevePiece, at + into.length);
    }
    joined.push(knit(id, typeOf(id, into), into));
  }
  holdUnderarm();
  if (next !== bodyRing.length) fail("the joining round leaves some of the body unknitted");
  for (const [sleevePiece, held] of tops) if (fromSleeve.get(sleevePiece) !== held.stitches.length) fail(`the joining round leaves some of ${sleevePiece} unknitted`);
  // Named once the chart's rows are counted the other way: see below.
  const joiningRound = rounds.length;
  record(joined, td.roundLabels[lastYoke], "round");

  // The yoke, up to the short rows, then the short rows turned round, then on up to the neck.
  for (let k = yoke.rounds.length - 2; k >= 0; k--) {
    const r = yoke.rounds[k];
    if (inBlock.has(r)) {
      if (r === block[0]) blockRows();
      continue;
    }
    needlesFor(lastKept(r));
    const made = roundUp(r);
    record(made, r === 0 ? swapEnds(td.roundLabels[r]) : shapedLabel(td.roundLabels[r], made, out), "round");
  }

  /**
   * The short rows, turned round. From the top down they raise the back of
   * the neck over the round before them, turning further past the middle of
   * the back each time; from the bottom up they raise it under the round after
   * them just as much, each row turning as far past the middle of the back as
   * the same row from the top down, but on the other side - the rounds run
   * the other way round - so that every column of them is as tall as it was.
   * Each stitch is twinned with the one as far up its column from the yoke:
   * knitted into the one under it, as its twin was into the one over it.
   */
  function blockRows() {
    const foot = td.rounds[before];
    const ring = foot.length;
    const columnOf = new Map<number, number>();
    foot.forEach((id, k) => columnOf.set(id, k));
    const columns: number[][] = Array.from({ length: ring }, () => []);
    for (const r of block) {
      for (const id of td.rounds[r]) {
        if (dropped[id]) continue;
        const below = worksInto(S[id])[0];
        const column = columnOf.get(below);
        if (column === undefined) fail(`short-row stitch ${id} is in no column`);
        columnOf.set(id, column!);
        columns[column!].push(id);
      }
    }
    const height = new Int32Array(ring);
    needlesFor(lastKept(block[0]));
    block.forEach((r, n) => {
      const made: number[] = [];
      const wrong = td.roundKinds[r] === "wrong";
      for (const id of td.rounds[r]) {
        if (dropped[id]) continue;
        const place = columnOf.get(id)!;
        const column = columns[ring - 1 - place];
        const twin = column[column.length - 1 - height[place]++];
        if (twin === undefined) fail(`the short rows raise the column at ${place} more than from the top down`);
        const into = targetsOf(twin);
        const look = typeOf(twin, into);
        const plain = look === "p1" || look === "k1tbl" || look === "p1tbl" ? look : "k1";
        made.push(knit(twin, wrong ? (kinds[plain].otherSide ?? plain) : plain, into, wrong ? { wrongSide: true } : {}));
      }
      record(made, td.roundLabels[r], td.roundKinds[r] as RoundKind);
      if (n < block.length - 1) step({ type: "turn" });
    });
    columns.forEach((column, place) => {
      if (height[ring - 1 - place] !== column.length) fail(`the short rows raise the column at ${ring - 1 - place} less than from the top down`);
    });
  }

  // Each underarm grafted: the body's held stitches to the sleeve's, a pair at a time, each to the one cast on as or picked up out of it.
  for (const run of sleeves) {
    const sleeve = sleeveOf.get(run.piece)!;
    const bodyHeld = bodyUnderarms.get(sleeve.held.holder);
    const sleeveHeld = underarms.get(run.piece)!;
    if (!bodyHeld) fail(`${run.piece}'s underarm is never held on the body`);
    const pairs = bodyHeld!.stitches.map((id) => [id, buOf[sleeve.graftTo.get(twinOf[id])!]]);
    const theirs = new Set(sleeveHeld.stitches);
    if (pairs.length !== theirs.size || pairs.some(([, other]) => !theirs.has(other))) fail(`${run.piece}'s underarm does not graft stitch for stitch`);
    piece = run.piece;
    let first: number | undefined;
    for (const links of pairs) {
      const at = step({ type: "graft", holder: sleeveHeld.holder, links, slot: out[links[0]].slot }).id;
      first ??= at;
    }
    bodyHeld!.resumedAt = first;
    sleeveHeld.resumedAt = first;
  }

  for (const [id, steps] of [...stepsBefore, ...stepsAfter]) if (steps.length > 0 && buOf[id] < 0) fail(`a marker by stitch ${id}, which is left out`);
  for (let id = 1; id < count; id++) if (fabric(id) && !dropped[id] && buOf[id] < 0) fail(`stitch ${id} is never knitted`);

  /* ------------------------------------------------------------- the rest */

  /*
   * Chart rows counted from the other end, as each chart is turned over: the
   * last row of it the top down knits is the first the bottom up does. Round
   * by round, each its twin's row, for a chart may be knitted in passes, or
   * a part of it at a time, with rows doubled - so no run of rounds says how
   * far a chart goes. All of them together do: the furthest row of it knitted.
   */
  const chartRow = /^(.*), row (\d+)$/;
  const heights = new Map<string, number>();
  for (const label of labels) {
    const match = chartRow.exec(label);
    if (match) heights.set(match[1], Math.max(heights.get(match[1]) ?? 0, Number(match[2])));
  }
  labels.forEach((label, k) => {
    const match = chartRow.exec(label);
    if (match) labels[k] = `${match[1]}, row ${heights.get(match[1])! + 1 - Number(match[2])}`;
  });
  // The joining round: "Raglan · joining round", or where it is a row of a chart, "Yoke · Lozenges, row 1, joining round" - or of the yoke's own, "Yoke, row 1, joining round".
  const top = labels[joiningRound];
  labels[joiningRound] = /, row \d+$/.test(top)
    ? `${top.startsWith("Yoke,") ? "" : "Yoke · "}${top}, joining round`
    : `${top.includes(" · ") ? top.split(" · ")[0] : "Yoke"} · joining round`;

  holds.sort((p, q) => p.heldAt - q.heldAt);
  // Caught as the top down's floats are: with every yarn of a round followed, where they are caught so there.
  const every = floatCatches(S, td.rounds, td.roundKinds, { every: true }).every((id) => S[id].catch);
  for (const id of floatCatches(out, rounds, roundKinds, { every })) out[id].catch = true;

  // Each stitch of the fabric's twin, by their places in the two fabrics: see Twins.
  const fabricOut = new Int32Array(out.length).fill(-1);
  let at = 0;
  for (const stitch of out) if (stitch.id > 0 && isFabric(stitch)) fabricOut[stitch.id] = at++;
  // A bead whose stitch has no twin would be lost.
  for (const stitch of S) if (stitch.bead && buOf[stitch.id] < 0) fail(`stitch ${stitch.id} has a bead, and no twin to have it`);
  const twinned = new Int32Array(at);
  for (const stitch of out) if (fabricOut[stitch.id] >= 0) twinned[fabricOut[stitch.id]] = fabricIndex[twinOf[stitch.id]];
  // Beside a stitch never made: half way over it, from the top down's own round.
  const over = new Map<number, number>();
  td.rounds.forEach((round, r) => {
    const ring = td.roundKinds[r] === "round";
    round.forEach((id, k) => {
      if (dropped[id] || buOf[id] < 0) return;
      const side = (d: number) => {
        const j = ring ? (k + d + round.length) % round.length : k + d;
        const one = round[j];
        return one !== undefined && dropped[one] && !passedOver.has(one) ? one : undefined;
      };
      const left = side(-1);
      const right = side(1);
      if ((left === undefined) !== (right === undefined)) over.set(fabricOut[buOf[id]], fabricIndex[(left ?? right)!]);
    });
  });
  const twins: Twins = { fabric: twinned, over };

  return {
    stitches: out,
    rounds,
    roundLabels: labels,
    roundPieces: pieces,
    roundKinds,
    holds,
    needleChanges,
    checks: {},
    roundHeight: td.roundHeight,
    knitting: { fromSeam: true, stitches: out, rounds, roundKinds, roundPieces: pieces, roundHeight: td.roundHeight },
    bottomUp: true,
    twins,
  };
};

/** A cast-on's label from a bind-off's, and the other way: "Body · bind off" is "Body · cast on". */
const swapEnds = (label: string): string =>
  label.endsWith("bind off") ? `${label.slice(0, -"bind off".length)}cast on` : label.endsWith("cast on") ? `${label.slice(0, -"cast on".length)}bind off` : label;

/** A round's label as what it does from the bottom up: a shaping round, or a plain one, where the top down's was one or the other, or divided or picked up. */
const shapedLabel = (label: string, made: number[], stitches: Stitch[]): string => {
  const match = /^(.*) · (plain round|shaping round|dividing round|pick-up round)$/.exec(label);
  if (!match) return label;
  const shaped = made.some((id) => {
    const family = kinds[stitches[id].type].family;
    return family === "increase" || family === "decrease" || family === "split";
  });
  return `${match[1]} · ${shaped ? "shaping" : "plain"} round`;
};
