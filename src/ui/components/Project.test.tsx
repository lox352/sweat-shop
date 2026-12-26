import { act, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import App from "../App";
import { bareIdFor, getStorageNotice, readProject, renameProject, startProject } from "../../projects/projects";
import { actionsOf, readLog, writeLog } from "../../projects/timing/log";
import { sweaterById } from "../../library/catalogue";
import { sweaterStitches } from "../../library/knitting";
import { currentEdition } from "../../library/editions";
import { countedAt } from "../../reading/counted";
import { upTo } from "../../reading/places";
import { segmentsOf } from "../../reading/segments";
import { type ChartLayout, rowName } from "../../reading/layout";

vi.mock("./SweaterModel", () => ({ default: () => null }));
// The chart isn't drawn here, but what each is given to draw is kept, in the order they are drawn, until the test is over.
const charts = vi.hoisted(() => [] as { layout: ChartLayout }[]);
vi.mock("../chart/Chart", () => ({ default: (props: { layout: ChartLayout }) => { charts.push(props); return null; } }));
// The note on an update, which says how it falls for the knitter (see its own tests): here, taken, with the places the test says.
const update = vi.hoisted(() => ({ placed: undefined as { progress: number; pieces?: number[] } | undefined }));
vi.mock("./PatternUpdated", () => ({
  default: ({ onSwitch }: { onSwitch: (placed?: { progress: number; pieces?: number[] }) => void }) => (
    <button type="button" onClick={() => onSwitch(update.placed)}>Take the update</button>
  ),
}));
afterEach(() => { vi.useRealTimers(); localStorage.clear(); window.location.hash = ""; vi.restoreAllMocks(); charts.length = 0; });

it("saves once per action under StrictMode and undoes more than one step", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  window.location.hash = `#/project/${bareIdFor(project.id)}?knitting=1`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const writes = vi.spyOn(Storage.prototype, "setItem");
  // The project itself; the knitting-time log beside it is written separately.
  const saves = { get calls() { return writes.mock.calls.filter(([key]) => key.startsWith("project-")); } };
  const click = async (label: string) => {
    const button = [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
    expect(button, label).toBeDefined();
    await act(async () => button!.click());
  };
  try {
    await act(async () => root.render(<StrictMode><App /></StrictMode>));
    const summary = document.createElement("summary");
    host.append(summary);
    await act(async () => summary.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true })));
    expect(saves.calls).toHaveLength(0);
    summary.remove();
    // The cast-on: 124 stitches.
    await click("End of round");
    expect(saves.calls).toHaveLength(1);
    expect(readProject(project.id)?.progress).toBe(124);
    expect(getStorageNotice()).toBe("");
    // Joined in the round, a step of its own.
    await click("Joined: carry on");
    expect(saves.calls).toHaveLength(2);
    expect(readProject(project.id)?.progress).toBe(125);
    await click("End of round");
    expect(saves.calls).toHaveLength(3);
    expect(readProject(project.id)?.progress).toBe(249);
    await click("Undo");
    expect(saves.calls).toHaveLength(4);
    expect(readProject(project.id)?.progress).toBe(125);
    await click("Undo");
    expect(readProject(project.id)?.progress).toBe(124);
    // Every change went into the knitting-time log once, the undos marked,
    // after one opening (by link, since the app was loaded before the address
    // was set): StrictMode's double mount writes nothing extra.
    const rows = readLog(project.id);
    expect(rows.filter(row => row[2] !== undefined && row[2] >= 10).map(row => row[2])).toEqual([10]);
    expect(actionsOf(rows).map(({ from, to, undo }) => [from, to, !!undo])).toEqual([
      [0, 124, false], [124, 125, false], [125, 249, false], [249, 125, true], [125, 124, true],
    ]);
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("opens the time spent over the chart, from the bar under it, once there is time to show", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  // Two evenings of a run of eight every 25 seconds.
  const rows: number[][] = [[1_790_000_000, 0, 10]];
  for (let i = 0; i < 160; i++) rows.push([i === 80 ? 20 * 3600 : 25, 8]);
  writeLog(project.id, rows);
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: 1280 }));
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const button = (label: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
  try {
    await act(async () => root.render(<App />));
    expect(host.textContent).toContain("knitted");
    await act(async () => button("Time")!.click());
    expect(window.location.hash).toContain("stats=1");
    const panel = host.querySelector(".stats-panel")!;
    expect(panel.textContent).toMatch(/2\s*sittings/);
    const radios = [...host.querySelectorAll('[role="radio"]')].map(r => [r.textContent, r.getAttribute("aria-checked")]);
    expect(radios).toEqual([["Pattern", "false"], ["Pace", "true"], ["Sittings", "false"]]);
    await act(async () => button("Sittings")!.click());
    expect(panel.textContent).toContain("Each colour a sitting");
    await act(async () => button("Your speeds")!.click());
    const sheet = host.querySelector(".stats-speeds")!;
    expect(sheet.textContent).toContain("You knit a stitch in about");
    expect(sheet.textContent).toContain("Knit");
    await act(async () => button("Done")!.click());
    expect(host.querySelector(".stats-panel")).toBeNull();
    expect(window.location.hash).not.toContain("stats=1");
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("offers no statistics while nothing has been timed", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart?stats=1`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  try {
    await act(async () => root.render(<App />));
    expect(host.querySelector(".stats-panel")).toBeNull();
    expect([...host.querySelectorAll("button")].some(b => b.textContent?.trim() === "Time")).toBe(false);
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("keeps its link in its address, and never writes it over an address changed from outside the page", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  const chart = `#/project/${bareIdFor(project.id)}/chart`;
  window.location.hash = chart;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const button = (label: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
  try {
    await act(async () => root.render(<App />));
    // Its link is in its address from the first.
    expect(window.location.hash).toMatch(/\/chart\?jumper=[\w-]+$/);
    const first = window.location.hash;
    // The jumper changes: its link is another, written once it has stopped changing.
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    await act(async () => renameProject(project.id, "Dad's"));
    expect(window.location.hash).toBe(first);
    /*
     * And in that moment the address is changed from outside - typed, gone
     * back to. The browser has it at once, and the page only when it is
     * told, a moment after: the link's turn comes between the two.
     */
    window.history.replaceState(null, "", `${chart}?knitting=1`);
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    // It is not written over where the knitter was going.
    expect(window.location.hash).toBe(`${chart}?knitting=1`);
    vi.useRealTimers();
    // The page is told.
    await act(async () => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    // The page has caught up, on the knitting that was asked for, and the link is written there.
    expect(button("End of round")).toBeDefined();
    expect(window.location.hash).toMatch(/\/chart\?knitting=1&jumper=[\w-]+$/);
    expect(window.location.hash).not.toContain(first.split("jumper=")[1]);

    // Put away - the phone locked - a change is written at once, straight into the address; and one after it, when the page is back, as before.
    await act(async () => renameProject(project.id, "Mam's"));
    const before = window.location.hash;
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    Reflect.deleteProperty(document, "visibilityState");
    const putAway = window.location.hash;
    expect(putAway).not.toBe(before);
    expect(putAway).toMatch(/\/chart\?knitting=1&jumper=[\w-]+$/);
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    await act(async () => renameProject(project.id, "Nobody's"));
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(window.location.hash).not.toBe(putAway);
    expect(window.location.hash).toMatch(/\/chart\?knitting=1&jumper=[\w-]+$/);
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("knits each piece in its own place, where they are knitted in any order, and undoes back to where each was", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs");
  const [body, sleeve, other] = segmentsOf(knitting).segments;
  // Deep in the body, put down for the first sleeve, not yet begun: its held stitches to take up next.
  const bodyAt = body.last - 400;
  const pieces = [bodyAt, sleeve.first - 1, other.first - 1];
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: sleeve.first - 1, pieces }));
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart?knitting=1`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const click = async (label: string) => {
    const button = [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
    expect(button, label).toBeDefined();
    await act(async () => button!.click());
  };
  const kept = () => {
    const now = readProject(project.id)!;
    return { progress: now.progress, pieces: now.pieces };
  };
  try {
    await act(async () => root.render(<App />));
    await click("On the needles: carry on");
    expect(kept()).toEqual({ progress: sleeve.first, pieces: [bodyAt, sleeve.first, other.first - 1] });
    await click("End of round");
    const round = kept().progress;
    expect(round).toBeGreaterThan(sleeve.first);
    expect(round).toBeLessThan(sleeve.last);
    // The body stays where it was put down.
    expect(kept()).toEqual({ progress: round, pieces: [bodyAt, round, other.first - 1] });
    await click("Undo");
    await click("Undo");
    expect(kept()).toEqual({ progress: sleeve.first - 1, pieces });
    // Knitting, untimed where the knitting went to the sleeve without it, and undone.
    expect(actionsOf(readLog(project.id)).map(({ from, to, undo, untimed }) => [from, to, !!undo, !!untimed])).toEqual([
      [0, sleeve.first - 1, false, true],
      [sleeve.first - 1, sleeve.first, false, false],
      [sleeve.first, round, false, false],
      [round, sleeve.first, true, false],
      [sleeve.first, sleeve.first - 1, true, false],
    ]);
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("goes on from a piece finished out of the pattern's order to the first not finished, and back on undo", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs");
  const [body, sleeve, other] = segmentsOf(knitting).segments;
  const { index } = countedAt(sweaterById("hamefarin")!, knitting, upTo(0));
  // The first sleeve finished; the body in hand, at the start of its last round.
  const lastRound = index.rounds[index.roundOf.get(body.last)! - 1];
  const bodyAt = lastRound[0] - 1;
  const pieces = [bodyAt, sleeve.last, other.first - 1];
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: bodyAt, pieces }));
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart?knitting=1`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const click = async (label: string) => {
    const button = [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
    expect(button, label).toBeDefined();
    await act(async () => button!.click());
  };
  const kept = () => {
    const now = readProject(project.id)!;
    return { progress: now.progress, pieces: now.pieces };
  };
  try {
    await act(async () => root.render(<App />));
    // The body's last round: the body finished, and on to the second sleeve - back in the pattern's order, kept as progress alone.
    await click("End of round");
    expect(kept()).toEqual({ progress: other.first - 1, pieces: undefined });
    expect([...host.querySelectorAll("button")].some(b => b.textContent?.trim() === "On the needles: carry on")).toBe(true);
    await click("Undo");
    expect(kept()).toEqual({ progress: bodyAt, pieces });
    expect(actionsOf(readLog(project.id)).slice(1).map(({ from, to, undo, untimed }) => [from, to, !!undo, !!untimed])).toEqual([
      [bodyAt, body.last, false, false],
      [body.last, other.first - 1, false, true],
      [other.first - 1, body.last, false, true],
      [body.last, bodyAt, true, false],
    ]);
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("takes an update with each piece where the note carried it to, and nothing before it to undo", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs");
  const [body, sleeve, other] = segmentsOf(knitting).segments;
  const bodyAt = body.last - 400;
  // Up to date with an edition the size has moved on from, the body put down for the first sleeve.
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), upTo: "0a0b0c0d0e0f", progress: sleeve.first - 1, pieces: [bodyAt, sleeve.first - 1, other.first - 1] }));
  const id = bareIdFor(project.id);
  window.location.hash = `#/project/${id}/chart?knitting=1`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const button = (label: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
  try {
    await act(async () => root.render(<App />));
    await act(async () => button("On the needles: carry on")!.click());
    expect(button("Undo")!.disabled).toBe(false);
    // To the jumper's page, and its note on the update, which carries each piece to it.
    await act(async () => { window.location.hash = `#/project/${id}`; await new Promise((done) => setTimeout(done, 0)); });
    // The body a stitch on in the update, say: kept as the note says.
    update.placed = { progress: sleeve.first, pieces: [bodyAt + 1, sleeve.first, other.first - 1] };
    await act(async () => button("Take the update")!.click());
    const now = readProject(project.id)!;
    expect(now.edition).toBe(currentEdition("hamefarin", "xs"));
    expect(now.upTo).toBeUndefined();
    expect({ progress: now.progress, pieces: now.pieces }).toEqual(update.placed);
    // Back to knitting: the tap before the update was on another knitting, not one to undo now.
    await act(async () => { window.location.hash = `#/project/${id}/chart?knitting=1`; await new Promise((done) => setTimeout(done, 0)); });
    expect(button("Undo")!.disabled).toBe(true);
  } finally { update.placed = undefined; await act(async () => root.unmount()); host.remove(); }
});

it("opens the pieces from the piece's name, takes another in hand where it is, and undoes each piece's own moves", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs");
  const [body, sleeve, other] = segmentsOf(knitting).segments;
  // Deep in the body, in hand; the first sleeve begun, the second not.
  const bodyAt = body.last - 400;
  const sleeveAt = sleeve.first + 100;
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: bodyAt, pieces: [bodyAt, sleeveAt, other.first - 1] }));
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart?knitting=1`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const button = (label: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
  const click = async (label: string) => {
    expect(button(label), label).toBeDefined();
    await act(async () => button(label)!.click());
  };
  const sheet = () => host.querySelector<HTMLElement>('[role="dialog"][aria-label="Pieces"]');
  const kept = () => {
    const now = readProject(project.id)!;
    return { progress: now.progress, pieces: now.pieces };
  };
  try {
    await act(async () => root.render(<App />));
    await click("End of round");
    const bodyRound = kept().progress;
    // The piece's name opens the pieces: the body on the needles, each sleeve to knit.
    await click("Body");
    expect([...sheet()!.querySelectorAll(".pieces-piece strong")].map(name => name.textContent)).toEqual(["Body", "Left sleeve", "Right sleeve"]);
    // The one in hand to carry on with, which puts the pieces away and moves nothing.
    await act(async () => sheet()!.querySelector<HTMLButtonElement>('.is-in-hand button[aria-label="Carry on with the body"]')!.click());
    expect(sheet()).toBeNull();
    expect(kept().progress).toBe(bodyRound);
    await click("Body");
    expect(sheet()!.querySelector('button[aria-label="Begin the right sleeve"]')).not.toBeNull();
    // Keys pressed with the pieces open are theirs: nothing is knitted behind them.
    expect(document.activeElement).toBe(sheet());
    for (const key of [" ", "ArrowRight", "Enter", "ArrowUp"]) {
      await act(async () => sheet()!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true })));
    }
    expect(kept().progress).toBe(bodyRound);
    await act(async () => sheet()!.querySelector<HTMLButtonElement>('button[aria-label="Knit the left sleeve"]')!.click());
    expect(sheet()).toBeNull();
    expect(kept()).toEqual({ progress: sleeveAt, pieces: [bodyRound, sleeveAt, other.first - 1] });
    // The body's round is the body's to undo, not the sleeve's.
    expect(button("Undo")!.disabled).toBe(true);
    await click("End of round");
    const sleeveRound = kept().progress;
    expect(sleeveRound).toBeGreaterThan(sleeveAt);
    await click("Undo");
    expect(kept()).toEqual({ progress: sleeveAt, pieces: [bodyRound, sleeveAt, other.first - 1] });
    expect(button("Undo")!.disabled).toBe(true);
    // The body back in hand, where it was: its round undone, the sleeve where it is.
    await click("Left sleeve");
    await act(async () => sheet()!.querySelector<HTMLButtonElement>('button[aria-label="Knit the body"]')!.click());
    expect(kept().progress).toBe(bodyRound);
    await click("Undo");
    expect(kept()).toEqual({ progress: bodyAt, pieces: [bodyAt, sleeveAt, other.first - 1] });
    // Taking a piece in hand knits nothing: untimed, each time.
    expect(actionsOf(readLog(project.id)).map(({ from, to, undo, untimed }) => [from, to, !!undo, !!untimed])).toEqual([
      [0, bodyAt, false, true],
      [bodyAt, bodyRound, false, false],
      [bodyRound, sleeveAt, false, true],
      [sleeveAt, sleeveRound, false, false],
      [sleeveRound, sleeveAt, true, false],
      [sleeveAt, bodyRound, false, true],
      [bodyRound, bodyAt, true, false],
    ]);
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("names the piece in hand plainly until another can be knitted", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart?knitting=1`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  try {
    await act(async () => root.render(<App />));
    // At the cast-on, from the top down, the sleeves wait for the yoke to divide.
    expect(host.querySelector(".knitting-pieces")).toBeNull();
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("says what the piece in hand waits for, and takes the knitter to it", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim", {}, undefined, { bottomUp: true });
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs", undefined, true);
  const [sleeve, other, body, graft, otherGraft] = segmentsOf(knitting).segments;
  // The body knitted up to the round that joins the sleeves on, where it takes up the first sleeve's stitches: that sleeve half knitted.
  const joins = body.waits.find(wait => wait.on === 0)!;
  const sleeveAt = Math.floor((sleeve.first + sleeve.last) / 2);
  const pieces = [sleeveAt, other.first - 1, joins.at - 1, graft.first - 1, otherGraft.first - 1];
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: joins.at - 1, pieces }));
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart?knitting=1`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const button = (label: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
  try {
    await act(async () => root.render(<App />));
    expect(host.textContent).toContain("Knit the left sleeve first");
    expect(host.textContent).toContain("so it needs finishing before you can carry on here");
    expect(button("End of round")).toBeUndefined();
    await act(async () => button("Knit the left sleeve")!.click());
    const now = readProject(project.id)!;
    expect({ progress: now.progress, pieces: now.pieces }).toEqual({ progress: sleeveAt, pieces });
    // Each piece says what it waits for: the second sleeve's graft, for that sleeve and the yoke both.
    await act(async () => host.querySelector<HTMLButtonElement>(".knitting-pieces")!.click());
    const rows = [...host.querySelectorAll(".pieces-piece")].map(row => row.textContent);
    expect(rows).toHaveLength(5);
    expect(rows[2]).toContain("waits for the left sleeve");
    expect(rows[3]).toContain("Not begun · waits for the left sleeve");
    expect(rows[4]).toContain("Not begun · waits for the right sleeve and the yoke");
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("says through the round after the divide that the pieces can be knitted in any order, until put away", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs");
  const [, sleeve, other] = segmentsOf(knitting).segments;
  // The dividing round knitted: the next is the first round all after the sleeves' stitches put on hold.
  const next = knitting.rounds.find(round => round[0] > Math.max(sleeve.waits[0].through, other.waits[0].through))!;
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: next[0] - 1 }));
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart?knitting=1`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const button = (label: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
  const note = () => host.querySelector(".knitting-note")?.textContent;
  try {
    await act(async () => root.render(<App />));
    expect(note()).toContain("The pieces, in any order");
    expect(note()).toContain("The left sleeve and the right sleeve can be begun now too. Carry on with the body, as the pattern goes");
    // Said as it comes, apart from what is said at every stitch.
    const said = [...host.querySelectorAll('.knitting-panel [aria-live="polite"]')].map(p => p.textContent ?? "");
    expect(said.filter(text => text.includes("The pieces, in any order"))).toHaveLength(1);
    expect(host.querySelector('.knitting-panel [role="status"]')?.textContent).not.toContain("in any order");
    // The way to them is the pieces.
    await act(async () => button("Choose a piece")!.click());
    expect(host.querySelector('[role="dialog"][aria-label="Pieces"]')).not.toBeNull();
    await act(async () => host.querySelector<HTMLButtonElement>('button[aria-label="Close the pieces"]')!.click());
    // Said through that round, and no further.
    await act(async () => button("End of round")!.click());
    expect(readProject(project.id)!.progress).toBe(next.at(-1));
    expect(note()).toBeUndefined();
    await act(async () => button("Undo")!.click());
    expect(note()).toContain("The pieces, in any order");
    // Put away, it stays away.
    await act(async () => host.querySelector<HTMLButtonElement>('button[aria-label="Put the note away"]')!.click());
    expect(note()).toBeUndefined();
    expect(readProject(project.id)!.progress).toBe(next[0] - 1);
    // And stays away once another is put away: the knitting moved on, as from another tab, to the body's last round; the body finished, and that note put away too.
    const [body] = segmentsOf(knitting).segments;
    const lastRound = knitting.rounds.filter(round => round[0] <= body.last).at(-1)!;
    const moveTo = async (progress: number) => {
      localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress, updatedAt: new Date(Date.now() + progress).toISOString() }));
      await act(async () => window.dispatchEvent(new StorageEvent("storage", { key: project.id })));
    };
    await moveTo(lastRound[0] - 1);
    for (let i = 0; i < 12 && readProject(project.id)!.progress < body.last; i++) {
      await act(async () => (button("End of round") ?? host.querySelector<HTMLButtonElement>("button.knitting-go"))!.click());
    }
    expect(note()).toContain("The body is finished");
    await act(async () => host.querySelector<HTMLButtonElement>('button[aria-label="Put the note away"]')!.click());
    expect(note()).toBeUndefined();
    await moveTo(next[0] - 1);
    expect(note()).toBeUndefined();
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("says the body is finished and what is next as the pattern goes, and takes the other sleeve first instead", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs");
  const [body, sleeve, other] = segmentsOf(knitting).segments;
  // The body's last round to knit.
  const last = knitting.rounds.filter(round => round[0] <= body.last).at(-1)!;
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: last[0] - 1 }));
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart?knitting=1`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const button = (label: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
  const note = () => host.querySelector(".knitting-note")?.textContent;
  try {
    await act(async () => root.render(<App />));
    // The round, and whatever steps end the body.
    for (let i = 0; i < 12 && readProject(project.id)!.progress < body.last; i++) {
      await act(async () => (button("End of round") ?? host.querySelector<HTMLButtonElement>("button.knitting-go"))!.click());
    }
    expect(readProject(project.id)!.progress).toBe(body.last);
    expect(note()).toContain("The body is finished");
    expect(note()).toContain("The left sleeve is next, as the pattern goes.");
    // The way to the other sleeve is in the note, not the step's pieces too.
    expect(button("Pieces")).toBeUndefined();
    await act(async () => button("Right sleeve first")!.click());
    const now = readProject(project.id)!;
    expect({ progress: now.progress, pieces: now.pieces }).toEqual({ progress: other.first - 1, pieces: [body.last, sleeve.first - 1, other.first - 1] });
    expect(note()).toBeUndefined();
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("from the bottom up, says at the start that any piece can be begun with", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim", {}, undefined, { bottomUp: true });
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs", undefined, true);
  const [sleeve, other, body, graft, otherGraft] = segmentsOf(knitting).segments;
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart?knitting=1`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const button = (label: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
  const note = () => host.querySelector(".knitting-note")?.textContent;
  try {
    await act(async () => root.render(<App />));
    expect(note()).toContain("Begin with any piece");
    expect(note()).toContain("The pattern begins with the left sleeve. The right sleeve or the body can come first instead");
    await act(async () => button("Choose a piece")!.click());
    await act(async () => host.querySelector<HTMLButtonElement>('button[aria-label="Begin the body"]')!.click());
    const now = readProject(project.id)!;
    expect({ progress: now.progress, pieces: now.pieces }).toEqual({ progress: body.first - 1, pieces: [0, sleeve.last, body.first - 1, graft.first - 1, otherGraft.first - 1] });
    expect(note()).toBeUndefined();
    expect(other.last).toBe(body.first - 1);
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("offers to knit the piece a tab of the chart shows, where it can be knitted now", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs");
  const [body, sleeve, other] = segmentsOf(knitting).segments;
  const [bodyAt, sleeveAt] = [body.last - 400, sleeve.first + 100];
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: bodyAt, pieces: [bodyAt, sleeveAt, other.first - 1] }));
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const button = (label: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
  const tab = (label: string) => [...host.querySelectorAll<HTMLButtonElement>(".view-tab")].find(b => b.textContent?.startsWith(label));
  const bar = () => host.querySelector(".look-bar")?.textContent ?? "";
  try {
    await act(async () => root.render(<App />));
    // The body's own tab: the bar as it always is.
    expect(bar()).toContain("Keep knitting");
    expect(bar()).not.toContain("this piece");
    // Another's: that piece, how it stands, and the way to knit it.
    await act(async () => tab("Right sleeve")!.click());
    expect(bar()).toContain("Right sleeve");
    expect(bar()).toContain("Not begun");
    expect(button("Begin this piece")).toBeDefined();
    await act(async () => tab("Left sleeve")!.click());
    expect(bar()).toMatch(/Left sleeveRound \d+ of \d+/);
    await act(async () => button("Knit this piece")!.click());
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
    expect(readProject(project.id)!.progress).toBe(sleeveAt);
    expect(host.querySelector(".knitting-panel")).not.toBeNull();
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("says what the piece a tab shows waits for, and keeps the way to the piece in hand", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: 30 }));
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const tab = (label: string) => [...host.querySelectorAll<HTMLButtonElement>(".view-tab")].find(b => b.textContent?.startsWith(label));
  const bar = () => host.querySelector(".look-bar")?.textContent ?? "";
  try {
    await act(async () => root.render(<App />));
    await act(async () => tab("Left sleeve")!.click());
    expect(bar()).toContain("Not begun · waits for the yoke");
    expect(bar()).toContain("Keep knitting");
    expect(bar()).not.toContain("this piece");
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("says under the chart where the knitting is as a piece is finished in the pattern's order, not how the finished one stands", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs");
  const [body] = segmentsOf(knitting).segments;
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: body.last }));
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const tab = (label: string) => [...host.querySelectorAll<HTMLButtonElement>(".view-tab")].find(b => b.textContent?.startsWith(label));
  const bar = () => host.querySelector(".look-bar")?.textContent ?? "";
  try {
    await act(async () => root.render(<App />));
    // The left sleeve is taken up on the body's chart, where its stitches are held: the bar is the knitting's, as it always is.
    expect(host.querySelector(".view-tab.is-shown")?.textContent).toMatch(/^Body/);
    expect(bar()).toContain("% knitted");
    expect(bar()).not.toContain("this piece");
    // And so on the body's own tab; another's is that piece's.
    await act(async () => tab("Body")!.click());
    expect(bar()).toContain("% knitted");
    await act(async () => tab("Right sleeve")!.click());
    expect(bar()).toContain("Begin this piece");
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("begins the second sleeve on the body's chart, the knitting it was held from, not on the first sleeve's", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs");
  const [body, sleeve, other] = segmentsOf(knitting).segments;
  const [bodyAt, sleeveAt] = [body.last - 400, sleeve.first + 100];
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: bodyAt, pieces: [bodyAt, sleeveAt, other.first - 1] }));
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const button = (label: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
  const tab = (label: string) => [...host.querySelectorAll<HTMLButtonElement>(".view-tab")].find(b => b.textContent?.startsWith(label));
  const view = () => host.querySelector(".chart-page")?.getAttribute("data-view");
  try {
    await act(async () => root.render(<App />));
    await act(async () => tab("Right sleeve")!.click());
    await act(async () => button("Begin this piece")!.click());
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
    expect(host.querySelector(".knitting-panel")).not.toBeNull();
    // Taking its stitches up is on the body's chart, as the left sleeve's is - where on it, see chart-marks' needleOn - and its first stitch picked up is on its own.
    expect(view()).toMatch(/^remaining-/);
    // Out of the pattern's order, the needles in hand are another piece's, whichever: the panel doesn't say what they are.
    const step = host.querySelector(".knitting-step")?.textContent ?? "";
    expect(step).toContain("Put the 70 held stitches back onto 3.25mm needles.");
    expect(step).not.toContain("changing from");
    await act(async () => button("On the needles: carry on")!.click());
    expect(view()).toBe("held-sleeve-right");
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("from the bottom up, begins a piece cast on from nothing on its own chart, not the last piece's", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim", {}, undefined, { bottomUp: true });
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs", undefined, true);
  const [sleeve] = segmentsOf(knitting).segments;
  // The left sleeve finished, in the pattern's order: next, the right sleeve's needles, before its cast-on.
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: sleeve.last }));
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart?knitting=1`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const button = (label: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
  const view = () => host.querySelector(".chart-page")?.getAttribute("data-view");
  try {
    await act(async () => root.render(<App />));
    expect(view()).toBe("piece-sleeve-right");
    // Its first step is the needles to cast it on with, no change between rounds, and another piece could be begun instead.
    const step = host.querySelector(".knitting-step")?.textContent ?? "";
    expect(step).toContain("Begin the right sleeve");
    expect(step).toContain("Cast it on with 2.75mm needles, changing from the 3.25mm ones.");
    expect(step).not.toContain("dashed rule");
    expect(host.querySelector('.knitting-panel [role="status"]')?.textContent).toBe("Begin the right sleeve. Cast it on with 2.75mm needles.");
    expect(button("Pieces")).toBeDefined();
    await act(async () => button("Changed: carry on")!.click());
    expect(view()).toBe("piece-sleeve-right");
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("from the bottom up, offers the pieces as one is begun, not as the body knits on across a sleeve's held stitches", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim", {}, undefined, { bottomUp: true });
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs", undefined, true);
  const [, , body] = segmentsOf(knitting).segments;
  // Every piece before it knitted, in the pattern's order: next, the left sleeve's stitches taken up by the round that joins it to the body.
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: body.waits[0].at - 1 }));
  window.location.hash = `#/project/${bareIdFor(project.id)}/chart?knitting=1`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const button = (label: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.trim() === label);
  try {
    await act(async () => root.render(<App />));
    expect(host.querySelector(".knitting-step")?.textContent).toContain("Knit across the left sleeve");
    expect(button("On the needles: carry on")).toBeDefined();
    expect(button("Pieces")).toBeUndefined();
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("windows the chart on the jumper's page as it opens, every round numbered as there: from the bottom up, a sleeve's as the sleeve counts them, not the body", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim", {}, undefined, { bottomUp: true });
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs", undefined, true);
  const [, sleeve] = segmentsOf(knitting).segments;
  // The right sleeve's 57th round begun. On the whole jumper's chart its row is shared with the body's 31st.
  const round = knitting.rounds.filter(ids => ids[0] >= sleeve.first && ids[0] <= sleeve.last)[56];
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: round[0] }));
  window.location.hash = `#/project/${bareIdFor(project.id)}`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  try {
    await act(async () => root.render(<App />));
    expect(host.querySelector(".chart-window-label strong")?.textContent).toBe("Right sleeve, round 57 of 138");
    expect(host.querySelector(".chart-window .chart-page")?.getAttribute("data-view")).toBe("piece-sleeve-right");
    const { layout } = charts.at(-1)!;
    expect(rowName(layout, layout.cells.get(round[1])!.row)).toBe(57);
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("lists the pieces on the jumper's page once they are knitted out of order, and goes to knit on, or another", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim");
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs");
  const [body, sleeve, other] = segmentsOf(knitting).segments;
  const [bodyAt, sleeveAt] = [body.last - 400, sleeve.first + 100];
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: bodyAt, pieces: [bodyAt, sleeveAt, other.first - 1] }));
  window.location.hash = `#/project/${bareIdFor(project.id)}`;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  try {
    await act(async () => root.render(<App />));
    const list = host.querySelector(".jumper-pieces");
    expect([...list!.querySelectorAll(".pieces-piece strong")].map(name => name.textContent)).toEqual(["Body", "Left sleeve", "Right sleeve"]);
    // One way forward: the piece in hand's.
    expect([...host.querySelectorAll(".jumper-now .btn-primary")].map(button => button.textContent)).toEqual(["Carry on"]);
    const page = window.location.hash;
    await act(async () => list!.querySelector<HTMLButtonElement>('button[aria-label="Carry on with the body"]')!.click());
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
    expect(readProject(project.id)!.progress).toBe(bodyAt);
    expect(host.querySelector(".knitting-panel")).not.toBeNull();
    await act(async () => { window.location.hash = page; await new Promise(resolve => setTimeout(resolve, 0)); });
    await act(async () => host.querySelector<HTMLButtonElement>('.jumper-pieces button[aria-label="Begin the right sleeve"]')!.click());
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
    const now = readProject(project.id)!;
    expect({ progress: now.progress, pieces: now.pieces }).toEqual({ progress: other.first - 1, pieces: [bodyAt, sleeveAt, other.first - 1] });
    expect(window.location.hash).toContain("/chart");
    expect(host.querySelector(".knitting-panel")).not.toBeNull();
  } finally { await act(async () => root.unmount()); host.remove(); }
});

it("lists the pieces on the jumper's page as soon as there is another to choose, kept to the pattern's order or not", async () => {
  const listedAt = async (options: { bottomUp?: true }, progress: number) => {
    const project = startProject("hamefarin", "xs", "simmer-dim", {}, undefined, options);
    localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress }));
    window.location.hash = `#/project/${bareIdFor(project.id)}`;
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    try {
      await act(async () => root.render(<App />));
      return {
        pieces: [...host.querySelectorAll(".jumper-pieces .pieces-piece")].map(row => `${row.querySelector("strong")!.textContent}: ${row.querySelector("button")?.textContent}`),
        forward: [...host.querySelectorAll(".jumper-now .btn-primary")].map(button => button.textContent),
      };
    } finally { await act(async () => root.unmount()); host.remove(); }
  };
  // From the top down, the yoke is all there is until a sleeve's last stitch is on hold: then that sleeve, whichever the dividing round comes to first, and then the other.
  const [body, sleeve, other] = segmentsOf(sweaterStitches(sweaterById("hamefarin")!, "xs")).segments;
  const [held, otherHeld] = [sleeve, other].map(({ waits }) => waits[0].through).sort((a, b) => a - b);
  expect(await listedAt({}, held - 1)).toEqual({ pieces: [], forward: ["Keep knitting"] });
  expect((await listedAt({}, held)).pieces.map(piece => piece.split(": ")[1])).toEqual(["Carry on", "Begin it"]);
  expect((await listedAt({}, otherHeld)).pieces).toHaveLength(3);
  expect(await listedAt({}, body.last - 400)).toEqual({ pieces: ["Body: Carry on", "Left sleeve: Begin it", "Right sleeve: Begin it"], forward: ["Carry on"] });
  // The last piece, with nothing else to choose.
  expect(await listedAt({}, other.first + 100)).toEqual({ pieces: [], forward: ["Keep knitting"] });
  // From the bottom up, any of them from the start; the underarms' grafts are to come, and not listed until they can be made.
  expect(await listedAt({ bottomUp: true }, 0)).toEqual({ pieces: ["Left sleeve: Begin it", "Right sleeve: Begin it", "Body: Begin it"], forward: ["Begin it"] });
});
