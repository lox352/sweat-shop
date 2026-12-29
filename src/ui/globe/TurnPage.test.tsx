import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Earth } from "../../globe/which";
import { sweaterById } from "../../library/catalogue";
import { paletteOf } from "../../reading/palette";
import TurnPage from "./TurnPage";
import { type Turning, useTurning } from "./useTurning";

const palette = paletteOf(sweaterById("earth-raglan")!.colourways[0]);
let host: HTMLDivElement;
let root: Root;
/** What the page round it is told: every Earth come to rest on, and whether it is at rest. */
let told: { settled: Earth; resting: boolean };
let renders = 0;

const Page = () => {
  const { turning, ...state } = useTurning();
  told = state as typeof told;
  renders++;
  return <TurnPage turning={turning as Turning as Turning<Earth>} palette={palette} />;
};

beforeEach(async () => {
  vi.useFakeTimers();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(<Page />));
  renders = 0;
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.useRealTimers();
});

const pass = (ms: number) => act(async () => void vi.advanceTimersByTime(ms));
const press = (name: string) => act(async () => host.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)!.click());
const readings = () => [...host.querySelectorAll(".dial output")].map((output) => output.textContent);

it("steps a degree at a time, and tells the page only once it has come to rest", async () => {
  expect(readings()).toEqual(["15°E", "0°", "Upright"]);
  for (let i = 0; i < 20; i++) {
    await press("Further west");
    await pass(20);
  }
  expect(readings()).toEqual(["5°W", "0°", "Upright"]);
  // Once, to say that it is on its way: a jumper is not started half turned.
  expect(renders).toBe(1);
  expect(told).toMatchObject({ resting: false, settled: { lon: 15 } });
  await pass(700);
  expect(told).toMatchObject({ resting: true, settled: { lat: 0, lon: -5, tilt: 0 } });
});

it("goes no further than a pole, and on round the other way", async () => {
  await act(async () => [...host.querySelectorAll("button")].find((button) => button.textContent!.startsWith("North Pole"))!.click());
  await pass(20);
  await press("Further north");
  await pass(20);
  expect(readings()[1]).toBe("90°N");
  await press("Further south");
  await pass(20);
  expect(readings()[1]).toBe("89°N");
  await press("Lean to the left");
  await pass(20);
  expect(readings()[2]).toBe("1° left");
});

it("goes on by itself while a button is held, and stops when it is let go", async () => {
  const button = host.querySelector<HTMLButtonElement>('button[aria-label="Further east"]')!;
  await act(async () => void button.dispatchEvent(new Event("pointerdown", { bubbles: true })));
  await pass(790);
  // As a browser has it: let go, and then clicked.
  await act(async () => {
    button.dispatchEvent(new Event("pointerup", { bubbles: true }));
    button.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
  });
  await pass(20);
  const [stopped] = readings();
  // A step at 380ms, and one each 70 after.
  expect(stopped).toBe("21°E");
  await pass(1000);
  expect(readings()[0]).toBe(stopped);
  // And a tap after it is a step as ever.
  await press("Further east");
  await pass(20);
  expect(readings()[0]).toBe("22°E");
});

it("has its arrows move the Earth the way they point, either way up", async () => {
  const said = () => [...host.querySelectorAll(".dial-step")].slice(0, 4).map((button) => button.getAttribute("aria-label"));
  expect(said()).toEqual(["Further east", "Further west", "Further north", "Further south"]);
  for (let i = 0; i < 91; i++) await press("Lean to the right");
  await pass(20);
  expect(said()).toEqual(["Further west", "Further east", "Further south", "Further north"]);
  await press("Further east");
  await press("Further south");
  await pass(20);
  expect(readings()).toEqual(["16°E", "1°S", "91° right"]);
});

it("is not at rest while it is held, however still", async () => {
  const globe = host.querySelector("canvas")!;
  const point = (type: string, x: number, y: number) =>
    act(async () => void globe.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, clientX: x, clientY: y }), { pointerId: 1 })));
  globe.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
  await point("pointerdown", 50, 50);
  await point("pointermove", 70, 50);
  await pass(3000);
  expect(readings()[0]).toBe("8°W");
  expect(told).toMatchObject({ resting: false, settled: { lon: 15 } });
  await point("pointerup", 70, 50);
  await pass(700);
  expect(told).toMatchObject({ resting: true, settled: { lon: -7.92 } });
});

it("can be asked again where you are, where the browser's question was put away and nothing said", async () => {
  const asked: PositionCallback[] = [];
  vi.stubGlobal("isSecureContext", true);
  Object.defineProperty(navigator, "geolocation", { configurable: true, value: { getCurrentPosition: (found: PositionCallback) => asked.push(found) } });
  try {
    await act(async () => root.render(<Page key="with a place" />));
    await press("Put where you are at the front");
    await press("Put where you are at the front");
    expect(asked).toHaveLength(1);
    await pass(21_000);
    await press("Put where you are at the front");
    expect(asked).toHaveLength(2);
    // Whichever answers first is the one it is turned to, once.
    const answer = (nth: number, latitude: number) => act(async () => asked[nth]({ coords: { latitude, longitude: 20.4 } } as GeolocationPosition));
    await answer(1, 59.6);
    await pass(1000);
    await answer(0, 10);
    await pass(1000);
    expect(readings()).toEqual(["20°E", "60°N", "Upright"]);
  } finally {
    Reflect.deleteProperty(navigator, "geolocation");
    vi.unstubAllGlobals();
  }
});
