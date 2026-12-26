import { describe, expect, it } from "vitest";
import { type Fitted, type Fitter, FitterLost } from "./fit";
import { type Settled, type Way, nearestFirst, wayKey, workThrough } from "./fits";

const tension = { stitchesPer10cm: 26, roundsPer10cm: 26 };
const way = (design: string, sizeId = "m", bottomUp = false): Way => ({ design, sizeId, bottomUp });

/** A fitter that answers as it is told to, and notes what it was asked. */
const answering = (answer: (design: string) => Fitted | Error) => {
  const asked: string[] = [];
  const fitter: Fitter = {
    ask: async (question, on) => {
      asked.push(wayKey({ design: question.design, sizeId: question.sizeId, bottomUp: !!question.bottomUp }));
      const came = answer(question.design);
      if (came instanceof Error) throw came;
      on.fitted(came);
      return [];
    },
    stop: () => undefined,
  };
  return { fitter, asked };
};
const fitted = (design: string) => ({ option: design }) as Fitted;

const run = async (fitter: Fitter, wanted: () => Way[]) => {
  const settled = new Map<string, Settled>();
  let lost: string | undefined;
  await workThrough(fitter, tension, () => wanted().find((one) => !settled.has(wayKey(one))), {
    begun: () => undefined,
    progress: () => undefined,
    settled: (one, came) => settled.set(wayKey(one), came),
    lost: (why) => (lost = why),
  });
  return { settled, lost };
};

describe("every way of making a sweater, worked out", () => {
  it("is each worked out once, one that can't be laid out no reason to stop", async () => {
    const { fitter, asked } = answering((design) => (design === "b" ? new Error("it will not go in") : fitted(design)));
    const { settled, lost } = await run(fitter, () => [way("a"), way("b"), way("b", "m", true), way("c")]);
    expect(asked).toEqual(["a m down", "b m down", "b m up", "c m down"]);
    expect(settled.get("a m down")).toEqual({ at: "shown", fitted: fitted("a") });
    expect(settled.get("b m down")).toEqual({ at: "failed", why: "it will not go in" });
    expect(settled.get("c m down")?.at).toBe("shown");
    expect(lost).toBeUndefined();
  });

  it("goes next to what is wanted now, whatever was wanted when it began", async () => {
    let wanted = [way("a"), way("b"), way("c")];
    const { fitter, asked } = answering((design) => {
      if (design === "a") wanted = [way("c"), way("b"), way("a")];
      return fitted(design);
    });
    await run(fitter, () => wanted);
    expect(asked).toEqual(["a m down", "c m down", "b m down"]);
  });

  it("stops where nothing can be worked out, and only there", async () => {
    const none = answering(() => new FitterLost());
    const { settled, lost } = await run(none.fitter, () => [way("a"), way("b")]);
    expect(none.asked).toHaveLength(1);
    expect(settled.size).toBe(0);
    expect(lost).toContain("Check your connection");
    // Once one has been worked out, one that stops it is that one's own trouble.
    const one = answering((design) => (design === "b" ? new FitterLost() : fitted(design)));
    const after = await run(one.fitter, () => [way("a"), way("b"), way("c")]);
    expect(after.lost).toBeUndefined();
    expect([...after.settled.values()].map(({ at }) => at)).toEqual(["shown", "failed", "shown"]);
  });
});

it("wants what is chosen first, then what is one choice away, then the rest", () => {
  const sizes = ["s", "m", "l", "xl"];
  const apart: Record<string, number> = { now: 0, near: 1, far: 2 };
  const all = ["far", "near", "now"].flatMap((design) => sizes.flatMap((size) => [way(design, size), way(design, size, true)]));
  const order = nearestFirst(all, way("now", "m", true), sizes, (design) => apart[design]).map(wayKey);
  expect(order.slice(0, 12)).toEqual([
    "now m up", "now m down", "near m up", "near m down", "far m up", "far m down",
    "now s up", "now s down", "now l up", "now l down", "now xl up", "now xl down",
  ]);
  expect(new Set(order).size).toBe(all.length);
  expect(order.slice(12, 18).every((key) => key.startsWith("near"))).toBe(true);
});
