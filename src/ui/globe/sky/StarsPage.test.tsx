import { act } from "react";
import { type Root, createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { kinds } from "../../../globe/kinds";
import { type Sky, publishedSky } from "../../../globe/sky/which";
import type { Crowded } from "../OnItPage";
import { type Turning, useTurning } from "../useTurning";
import MilkyWayPage from "./MilkyWayPage";
import StarsPage from "./StarsPage";

let host: HTMLElement;
let root: Root;
let turning: Turning<Sky>;
/** What the knitting has been counted as: a moment behind, until it is told otherwise. */
let counted: Crowded;

const Page = () => {
  turning = useTurning(kinds.sky).turning as unknown as Turning<Sky>;
  return (
    <>
      <StarsPage turning={turning} crowds={counted} />
      <MilkyWayPage turning={turning} />
    </>
  );
};
const draw = () => act(async () => root.render(<Page />));
const pass = (ms: number) => act(async () => void vi.advanceTimersByTime(ms));
const button = (name: string) => [...host.querySelectorAll("button")].find((one) => (one.getAttribute("aria-label") ?? one.textContent!).startsWith(name))!;
const press = async (name: string) => {
  await act(async () => button(name).click());
  await pass(20);
};
const reading = (name: string) => host.querySelector(`[role=group][aria-label="${name}"] output`)!.textContent;

beforeEach(async () => {
  vi.useFakeTimers();
  counted = { on: publishedSky, rounds: 480, crowded: 0, stars: 1485 };
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await draw();
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.useRealTimers();
});

it("says how many stars there are, and in how many rounds of three yarns, only of the sky that was counted", async () => {
  expect(reading("How faint")).toBe("To magnitude 5: 1,485 stars");
  await press("Fewer stars");
  expect(reading("How faint")).toBe("To magnitude 4.5");
  await press("White yarn");
  expect(host.textContent).toContain("Three yarns in some rounds.");
  counted = { on: { ...publishedSky, faintest: 4.5, stars: "yarn" }, rounds: 480, crowded: 170, stars: 830 };
  await draw();
  expect(reading("How faint")).toBe("To magnitude 4.5: 830 stars");
  expect(host.textContent).toContain("Three yarns in 170 of 480 rounds.");
});

it("says when a dial can go no further, and leaves the sky as it is", async () => {
  expect(button("More stars").getAttribute("aria-disabled")).toBeNull();
  await press("More stars");
  expect(reading("How faint")).toBe("To magnitude 5.5");
  expect(button("More stars").getAttribute("aria-disabled")).toBe("true");
  const was = turning.now();
  await press("More stars");
  expect(turning.now()).toBe(was);

  expect(button("More of it").getAttribute("aria-disabled")).toBe("true");
  for (let i = 0; i < 4; i++) await press("Less of it");
  expect(reading("How much")).toBe("Only its heart");
  expect(button("Less of it").getAttribute("aria-disabled")).toBe("true");
});
