import { expect, it, vi } from "vitest";
import type { FitAnswer, FitQuestion, Fitted } from "../library/fit";

const planned = vi.hoisted(() => ({ times: 0 }));
vi.mock("./fit", async (original) => {
  const real = await original<typeof import("./fit")>();
  return { ...real, fit: (...asked: Parameters<typeof real.fit>) => (planned.times++, real.fit(...asked)) };
});

/** What the worker answers a question, asked as a page asks it. */
const asking = async () => {
  const scope = {} as { postMessage: (answer: FitAnswer) => void; onmessage: (event: { data: FitQuestion }) => Promise<void> };
  vi.stubGlobal("self", scope);
  vi.resetModules();
  await import("./fit.worker");
  return async (question: FitQuestion): Promise<Fitted> => {
    let fitted: Fitted | undefined;
    scope.postMessage = (answer) => {
      if ("fitted" in answer) fitted = structuredClone(answer.fitted);
      if ("cannot" in answer) throw new Error(answer.cannot);
    };
    await scope.onmessage({ data: question });
    return fitted!;
  };
};

it("plans a sweater once for both ways up, and each is what it would be asked alone", async () => {
  const question = { design: "hamefarin", sizeId: "m", tension: { stitchesPer10cm: 24, roundsPer10cm: 28 } };
  const together = await asking();
  planned.times = 0;
  const [down, up, again] = [await together(question), await together({ ...question, bottomUp: true }), await together(question)];
  expect(planned.times).toBe(1);
  expect(again).toEqual(down);
  expect(up.twin).toEqual(down.file);
  expect(up).toEqual(await (await asking())({ ...question, bottomUp: true }));
  // Another tension is another plan.
  const other = await together({ ...question, tension: { stitchesPer10cm: 25, roundsPer10cm: 28 } });
  expect(other.file.edition).not.toBe(down.file.edition);
  vi.unstubAllGlobals();
});
