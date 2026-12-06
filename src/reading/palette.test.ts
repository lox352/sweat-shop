import { describe, expect, it } from "vitest";
import { ballsOf, colourwayLabel, ownBalls, ownCarried, paletteOf, yarnFor } from "./palette";
import { sweaterById } from "../compiler/designs";

const sweater = sweaterById("hamefarin")!;
const colourwayOf = (id: string) => sweater.colourways.find((one) => one.id === id)!;
const metres = { A: 1000, B: 50, C: 40, D: 40, E: 100, F: 80, G: 30, H: 25 };

describe("the wool a colourway is knitted in", () => {
  it("gives a ball of its own to every yarn that has one, and counts it from its metres", () => {
    const colourway = colourwayOf("simmer-dim");
    const balls = ballsOf(colourway, metres);
    expect(balls).toHaveLength(8);
    expect(balls.every((ball) => ball.slots.length === 1)).toBe(true);
    // Spindrift is 105m a ball: 1000m is ten balls rounded up, 25m still one.
    expect(balls[0]).toMatchObject({ slots: ["A"], balls: 10 });
    expect(balls[7]).toMatchObject({ slots: ["H"], balls: 1 });
  });

  it("counts one wool once, however many yarns it does, with all their metres together", () => {
    const colourway = colourwayOf("simmer-dim");
    const chosen = { wool: "jamieson-s-of-shetland-spindrift-293", name: "Port Wine", code: "293", hex: "#382229" };
    const overrides = { B: chosen, G: chosen };
    const balls = ballsOf(colourway, metres, overrides);
    expect(balls).toHaveLength(7);
    const port = balls.find((ball) => ball.yarn.name === "Port Wine")!;
    expect(port.slots).toEqual(["B", "G"]);
    expect(port.metres).toBe(80);
    expect(port.yarn.approximate).toBe(false);
    expect(ownBalls(colourway, overrides)).toBe(1);
    // And the rest of the colourway is untouched.
    expect(yarnFor(paletteOf(colourway, overrides), "C").name).toBe("Mermaid");
  });

  it("says when a colourway has become your own", () => {
    const colourway = colourwayOf("moorit");
    expect(colourwayLabel(colourway, undefined)).toBe("Moorit");
    expect(colourwayLabel(colourway, { A: { hex: "#000000" } })).toBe("Your own, from Moorit");
  });
});

describe("the knitter's own wools, taken to another design of the same jumper", () => {
  // Each Year Once and Thirteen Strips: one colourway, but the waist's ribbing is named for the years beside it, which are not the same.
  const colourway = (id: string) => sweaterById(id)!.colourways.find((one) => one.id === "night-gentle-dark")!;
  const [once, lined] = [colourway("wool-week-strips-once-oldest"), colourway("wool-week-strips-lined-oldest")];
  const scarlet = { wool: "jamieson-s-of-shetland-spindrift-500", name: "Scarlet", code: "500", hex: "#b0232a" };

  it("go a ball at a time: every yarn of the other knitted in a wool the knitter changed takes theirs, whatever it is called there", () => {
    const onlyOnce = once.shades.map((shade) => shade.slot).filter((slot) => !lined.shades.some((shade) => shade.slot === slot));
    expect(onlyOnce.length).toBeGreaterThan(0);
    // The ball one of those is knitted in, all of it changed, as a ball is.
    const ball = ballsOf(once, {}).find((one) => one.slots.includes(onlyOnce[0]))!;
    expect(ball.yarn.wool).toBeDefined();
    const carried = ownCarried(once, Object.fromEntries(ball.slots.map((slot) => [slot, scarlet])), lined);
    const ofThatWool = lined.shades.filter((shade) => shade.wool === ball.yarn.wool).map((shade) => shade.slot);
    expect(Object.keys(carried).sort()).toEqual(ofThatWool.sort());
    // Among them one named otherwise than any of the first's.
    expect(ofThatWool.some((slot) => !once.shades.some((shade) => shade.slot === slot))).toBe(true);
    expect(ownBalls(lined, carried)).toBe(1);
    expect(ballsOf(lined, {}, carried).find((one) => one.yarn.name === "Scarlet")!.slots.sort()).toEqual(ofThatWool.sort());
  });

  it("go by the wool and not the name: a yarn called the same in both, but knitted in another wool in the other, is that wool's", () => {
    // As in a colourway that steps down the garment, on a sweater laid out for its knitter: its bands in the wools of where they now sit.
    const ball = ballsOf(once, {}).find((one) => one.slots.some((slot) => lined.shades.some((shade) => shade.slot === slot)))!;
    const slot = ball.slots.find((one) => lined.shades.some((shade) => shade.slot === one))!;
    const [other, into] = lined.shades.filter((shade) => shade.wool !== ball.yarn.wool);
    const knitted = once.shades.find((shade) => shade.slot === slot)!;
    const laid = { ...lined, shades: lined.shades.map((shade) => (shade.slot === slot ? { ...other, slot } : shade.slot === into.slot ? { ...knitted, slot: into.slot } : shade)) };
    const carried = ownCarried(once, Object.fromEntries(ball.slots.map((one) => [one, scarlet])), laid);
    expect(carried[slot]).toBeUndefined();
    expect(carried[into.slot]).toEqual(scarlet);
    expect(Object.keys(carried).sort()).toEqual(laid.shades.filter((shade) => shade.wool === ball.yarn.wool).map((shade) => shade.slot).sort());
  });

  it("let go of a wool the other has none of, and of nothing when there is nothing to carry", () => {
    const none = {};
    expect(ownCarried(once, none, lined)).toBe(none);
    expect(ownCarried(once, { "no such yarn": scarlet }, lined)).toEqual({});
  });
});
