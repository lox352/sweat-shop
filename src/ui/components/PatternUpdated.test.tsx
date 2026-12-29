import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { buildSweater } from "../../compiler/engine/engine";
import { testSweater, testSweaterChanged, testSweaterRedrawn } from "../../compiler/engine/test-sweater";
import type { Globe } from "../../globe/kinds";
import { publishedEarth } from "../../globe/which";
import { sweaterById } from "../../library/catalogue";
import { whenKnitting } from "../../library/knitting";
import type { SweaterStitches } from "../../pattern/knitted";
import { paletteOf } from "../../reading/palette";
import { type Places, placesOf, soFarOf } from "../../reading/places";
import { indexRounds } from "../../reading/progress";
import { segmentsOf } from "../../reading/segments";
import PatternUpdated from "./PatternUpdated";

// The size's knitting now, as the test says it is.
vi.mock("../../library/knitting", async (original) => ({ ...(await original<typeof import("../../library/knitting")>()), whenKnitting: vi.fn() }));

const down = buildSweater(testSweater, "one");
const [, left, right] = segmentsOf(down).segments;
const divided = down.rounds[down.roundLabels.indexOf("Body · dividing round")].at(-1)!;
// Only asked for the knitting now, which the test gives, and for recalculating the rest, which no note here offers.
const design = sweaterById("hamefarin")!;
const palette = paletteOf(design.colourways[0]);

let host: HTMLDivElement;
beforeEach(() => {
  host = document.createElement("div");
  document.body.append(host);
});
afterEach(() => {
  host.remove();
  vi.mocked(whenKnitting).mockReset();
});

/** The note, for a knitter of the test sweater at these places, with the knitting now `now`. */
const note = async (places: Places, now: SweaterStitches, globe?: Globe) => {
  vi.mocked(whenKnitting).mockResolvedValue(now);
  const handlers = { onSeen: vi.fn(), onSwitch: vi.fn(), onJoin: vi.fn(), onFit: vi.fn() };
  const root = createRoot(host);
  await act(async () =>
    root.render(
      <PatternUpdated
        sweater={design}
        size={design.sizes[0]}
        knitted={down}
        index={indexRounds(down.rounds, down.roundLabels, down.roundPieces)}
        soFar={soFarOf(down, places)}
        places={places}
        tension={undefined}
        fit={undefined}
        globe={globe}
        palette={palette}
        coloursOn={() => ({ palette, added: [] })}
        {...handlers}
      />,
    ),
  );
  const button = (label: string) => [...host.querySelectorAll("button")].find((one) => one.textContent?.trim().startsWith(label));
  return { ...handlers, button, root };
};

it("knitted in any order, takes an update ahead of every piece with each piece carried to it", async () => {
  // Two more rounds of body, which comes before the sleeves: the sleeves are 80 stitches on. Neither begun, the left put in hand.
  const longer = buildSweater(testSweaterChanged(["body"], { count: 5 }), "one");
  const [, longerLeft, longerRight] = segmentsOf(longer).segments;
  const { button, onSwitch, root } = await note({ at: [divided, left.first - 1, right.first - 1], hand: 1 }, longer);
  expect(host.textContent).toContain("Everything you have knitted is the same in the update.");
  await act(async () => button("Update from here")!.click());
  expect(onSwitch).toHaveBeenCalledWith({ progress: longerLeft.first - 1, pieces: [divided, longerLeft.first - 1, longerRight.first - 1] });
  act(() => root.unmount());
});

it("knitted in any order, doesn't offer an update a piece begun can't be carried to", async () => {
  const longer = buildSweater(testSweaterChanged(["body"], { count: 5 }), "one");
  const { button, root } = await note({ at: [divided, left.first + 5, right.first - 1], hand: 1 }, longer);
  expect(host.textContent).toContain("The update can't be joined to your knitting with each piece where it is.");
  expect(button("Update from here")).toBeUndefined();
  act(() => root.unmount());
});

it("knitted in any order, joins an update round the knitter to their rounds, with each piece carried to it", async () => {
  // Part way round the yoke's shaping round, a sleeve put in hand before the divide holds its stitches: the charts either side redrawn.
  const shaping = down.rounds[down.roundLabels.indexOf("Yoke · shaping round")];
  const early = { at: [shaping[20], left.first - 1, right.first - 1], hand: 1 };
  const { button, onJoin, root } = await note(early, buildSweater(testSweaterRedrawn(), "one"));
  await act(async () => button("Update from the end of")!.click());
  expect(onJoin).toHaveBeenCalledTimes(1);
  const [, round, placed] = onJoin.mock.calls[0];
  expect(round).toBe(down.roundLabels.indexOf("Yoke · shaping round") + 1);
  expect(placed).toEqual({ progress: left.first - 1, pieces: early.at });
  act(() => root.unmount());
});

it("in the pattern's order, takes an update ahead with progress where it is, as ever", async () => {
  const { button, onSwitch, root } = await note(placesOf(down, { progress: divided }), buildSweater(testSweaterChanged(["body"], { slot: "B" }), "one"));
  await act(async () => button("Update from here")!.click());
  expect(onSwitch).toHaveBeenCalledWith();
  act(() => root.unmount());
});

it("doesn't offer an update to knitting with an Earth of the knitter's own on it, whose place it would take", async () => {
  const longer = buildSweater(testSweaterChanged(["body"], { count: 5 }), "one");
  const { root } = await note(placesOf(down, { progress: 40 }), longer, publishedEarth);
  expect(host.textContent).toContain("so it can't be joined to your knitting, which has yours.");
  expect(host.querySelector("button")).toBeNull();
  act(() => root.unmount());
});

it("doesn't say an update changed what a knitter's own Earth did", async () => {
  const redrawn = buildSweater(testSweaterRedrawn(), "one");
  const whole = placesOf(down, { progress: down.stitches.length - 1 });
  const theirs = await note(whole, redrawn);
  expect(host.textContent).toContain("The change is in what you have already knitted");
  act(() => theirs.root.unmount());
  const { root } = await note(whole, redrawn, publishedEarth);
  expect(host.textContent).toContain("Nothing ahead of you changes");
  expect(host.textContent).not.toContain("The change is in");
  act(() => root.unmount());
});
