import { describe, expect, it } from "vitest";
import { placeAt } from "./places";
import { type Turn, placeUnder, rotationOf } from "./turn";
import { along, dragOf, dragged, leant, tipped, turnOf, wheeled } from "./turning";

const turns: Turn[] = [
  { lat: 0, lon: 15, tilt: 0 },
  { lat: -33, lon: 151, tilt: 20 },
  { lat: 70, lon: -170, tilt: -100 },
  { lat: 40, lon: 3, tilt: 180 },
  { lat: -90, lon: 40, tilt: 0 },
  { lat: 88, lon: 100, tilt: 35 },
];
/** What is so far across and down from the middle, as the front is looked at, in radians. */
const at = (across: number, down: number) => {
  const far = Math.hypot(across, down) || 1;
  return [Math.cos(far), (Math.sin(far) * across) / far, (-Math.sin(far) * down) / far] as [number, number, number];
};
const front = (turn: Turn) => placeUnder(rotationOf(turn), [1, 0, 0]);

describe("a globe turned by hand", () => {
  it("is said as the turn it is", () => {
    for (const turn of turns) {
      const back = rotationOf(turnOf(rotationOf(turn)));
      rotationOf(turn).forEach((x, i) => expect(back[i]).toBeCloseTo(x, 9));
    }
  });

  /** How far apart two places are, in degrees. */
  const apart = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
    const [p, q, d] = [a.lat, b.lat, a.lon - b.lon].map((x) => (x * Math.PI) / 180);
    return (Math.acos(Math.min(1, Math.sin(p) * Math.sin(q) + Math.cos(p) * Math.cos(q) * Math.cos(d))) * 180) / Math.PI;
  };

  it("goes with the finger, whichever way it leans and whatever is at the front: what a drag through the middle began from comes to it", () => {
    for (const turn of turns) {
      for (let k = 0; k < 8; k++) {
        const [across, down] = [Math.cos((k * Math.PI) / 4) * 0.1, Math.sin((k * Math.PI) / 4) * 0.1];
        const drag = dragOf(turn, [across, down], [0, 0]);
        // Spun or tipped, it goes as much that way as the drag is along its equator or its meridian.
        const { east, south } = along(turn, across, down);
        if (drag === "spin") expect(Math.abs(east)).toBeGreaterThanOrEqual(Math.abs(south) - 1e-9);
        if (drag === "tip") expect(Math.abs(south)).toBeGreaterThanOrEqual(Math.abs(east) - 1e-9);
        const lean = (turn.tilt * Math.PI) / 180;
        const went = drag === "spin" ? [east * Math.cos(lean), east * Math.sin(lean)] : drag === "tip" ? [-south * Math.sin(lean), south * Math.cos(lean)] : [across, down];
        const was = placeUnder(rotationOf(turn), at(-went[0], -went[1]));
        expect(apart(front(dragged(turn, drag, across, down, 0)), was), `${JSON.stringify(turn)}, ${k * 45} degrees round, a ${drag}`).toBeLessThan(1);
      }
    }
  });

  it("spins with the finger wherever it is taken hold of, beyond a pole too", () => {
    for (const lat of [-74, -60, -45, 0, 45, 60, 74]) {
      for (const tilt of [0, 60, 180]) {
        for (const [x, y] of [[0, 0], [0, -0.8], [0, 0.8], [0.5, -0.6], [-0.7, 0.2], [0.8, 0]]) {
          const turn = { lat, lon: 20, tilt };
          // Along its equator, to the east.
          const [across, down] = [Math.cos((tilt * Math.PI) / 180) * 0.02, Math.sin((tilt * Math.PI) / 180) * 0.02];
          const drag = dragOf(turn, [across, down], [x, y]);
          const depth = Math.sqrt(1 - x * x - y * y);
          const held = placeUnder(rotationOf(turn), [depth, x, -y]);
          // Where what was taken hold of is after it, in the jumper's own directions.
          const m = rotationOf(dragged(turn, drag, across, down, 0));
          const [p, q] = [(held.lat * Math.PI) / 180, (held.lon * Math.PI) / 180];
          const there = [Math.cos(p) * Math.cos(q), Math.cos(p) * Math.sin(q), Math.sin(p)];
          const [left, up] = [1, 2].map((axis) => m[axis] * there[0] + m[3 + axis] * there[1] + m[6 + axis] * there[2]);
          expect((left - x) * across + (-up - y) * down, `${lat} north, leaning ${tilt}, from ${x}, ${y}: ${drag}`).toBeGreaterThan(-1e-4);
        }
      }
    }
  });

  it("keeps its poles where they are as it is spun, and does nothing but tip as it is tipped", () => {
    for (const turn of turns) {
      const after = dragged(turn, "spin", 0.4, -0.1, 0.2);
      expect([after.lat, after.tilt]).toEqual([turn.lat, turn.tilt]);
      const small = tipped(turn, turn.lat > 0 ? -0.1 : 0.1);
      expect([small.lon, small.tilt]).toEqual([turn.lon, turn.tilt]);
    }
  });

  it("goes on over a pole as it is tipped, and back again", () => {
    const over = tipped({ lat: 80, lon: 20, tilt: 0 }, (20 * Math.PI) / 180);
    expect(over.lat).toBeCloseTo(80, 9);
    expect([over.lon, over.tilt]).toEqual([-160, -180]);
    // The same drag the other way: leaning the other way up, down it is north and not south.
    const back = dragged(over, "tip", 0, (-20 * Math.PI) / 180, 0);
    expect(back.lat).toBeCloseTo(80, 9);
    expect([back.lon, back.tilt]).toEqual([20, 0]);
  });

  it("is at the North Pole whatever it is said to lean there, where it is the same Earth", () => {
    const pole: Turn = { lat: 90, lon: 0, tilt: 0 };
    for (const tilt of [35, 180, -120]) {
      const same = { lat: 90, lon: -tilt, tilt };
      rotationOf(same).forEach((x, i) => expect(x).toBeCloseTo(rotationOf(pole)[i], 9));
      expect(placeAt(same)?.id).toBe("north-pole");
      expect(placeAt({ ...same, lon: 20 - tilt })).toBeUndefined();
    }
  });

  it("goes round like a wheel with a finger drawn round a pole, and rolls with one drawn across it", () => {
    const pole: Turn = { lat: 90, lon: 0, tilt: 0 };
    expect(dragOf(pole, [0, 0.1], [0.6, 0])).toBe("wheel");
    expect(dragOf(pole, [0.1, 0], [0, 0])).toBe("roll");
    for (const turn of [pole, { ...pole, lat: -90 }]) {
      // Clockwise by a radian, what was up is on the right.
      const up = placeUnder(rotationOf(turn), at(0, -0.3));
      const after = placeUnder(rotationOf(wheeled(turn, 1)), at(0.3 * Math.sin(1), -0.3 * Math.cos(1)));
      expect(apart(after, up)).toBeLessThan(1e-4);
    }
  });

  it("leans clockwise, twisted clockwise", () => {
    expect(leant(turns[0], Math.PI / 2).tilt).toBeCloseTo(90, 9);
    expect(leant({ ...turns[0], tilt: 170 }, Math.PI / 6).tilt).toBeCloseTo(-160, 9);
  });
});
