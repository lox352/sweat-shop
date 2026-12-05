import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import App from "../App";
import { currentEdition } from "../../library/editions";
import { bareIdFor, listProjects, readProject, startProject } from "../../projects/projects";

vi.mock("./SweaterModel", () => ({ default: () => null, OwnModel: () => null }));
vi.mock("../chart/Chart", () => ({ default: () => null }));
afterEach(() => { localStorage.clear(); window.location.hash = ""; vi.restoreAllMocks(); });

const mounted = async (hash: string, test: (host: HTMLElement) => Promise<void>) => {
  window.location.hash = hash;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  try {
    await act(async () => root.render(<App />));
    await test(host);
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
};

const buttonNamed = (host: HTMLElement, name: string) =>
  [...host.querySelectorAll("button")].find((button) => (button.querySelector("strong")?.textContent ?? button.textContent)?.trim() === name);

it("offers every size from the bottom up, under the sizes, and starts it that way up", async () => {
  await mounted("#/sweater/hamefarin?size=s&tab=size", async (host) => {
    const down = buttonNamed(host, "Top down")!;
    const up = buttonNamed(host, "Bottom up")!;
    expect(host.querySelector("#size-construction-heading")?.textContent).toBe("Construction");
    expect(down.getAttribute("aria-pressed")).toBe("true");
    expect(up.getAttribute("aria-pressed")).toBe("false");
    await act(async () => up.click());
    expect(buttonNamed(host, "Bottom up")!.getAttribute("aria-pressed")).toBe("true");
    // What was chosen, at the end of the pages, says so.
    const tab = [...host.querySelectorAll<HTMLElement>('[role="tab"]')].find((one) => one.textContent?.trim() === "Start")!;
    await act(async () => tab.click());
    expect(host.querySelector(".ready")?.textContent).toContain("ConstructionBottom up");
    await act(async () => buttonNamed(host, "Start knitting")!.click());
    const [project] = listProjects();
    expect(project).toMatchObject({ sweaterId: "hamefarin", sizeId: "s", bottomUp: true, edition: currentEdition("hamefarin", "s", true) });
  });
});

it("knits a sleeve first from the bottom up, and says how its underarm goes on hold", async () => {
  const project = startProject("hamefarin", "xs", "simmer-dim", {}, undefined, { bottomUp: true });
  await mounted(`#/project/${bareIdFor(project.id)}?knitting=1`, async (host) => {
    expect(host.textContent).toContain("Left sleeve");
    expect(host.textContent).toContain("bottom up");
  });
  // Up to the first hold: the end of the left sleeve.
  const { sweaterStitches } = await import("../../library/knitting");
  const { sweaterById } = await import("../../library/catalogue");
  const knitting = sweaterStitches(sweaterById("hamefarin")!, "xs", project.edition, true);
  const hold = knitting.stitches.find((stitch) => stitch.type === "hold")!;
  localStorage.setItem(project.id, JSON.stringify({ ...readProject(project.id), progress: hold.id - 1 }));
  await mounted(`#/project/${bareIdFor(project.id)}?knitting=1`, async (host) => {
    // The round begins in the middle of the underarm: its first stitches, then the rest of the sleeve, then its last, and only then is the yarn cut.
    expect(host.textContent).toContain("Put the underarm on hold");
    expect(host.textContent).toContain("left sleeve's underarm, which the round begins in the middle of");
    expect(host.textContent).not.toContain("cut the yarn");
    await act(async () => buttonNamed(host, "Held: carry on")!.click());
    expect(host.textContent).toContain("Put the left sleeve on hold");
    expect(host.textContent).toContain("all of the sleeve but its underarm");
    expect(host.textContent).not.toContain("cut the yarn");
    await act(async () => buttonNamed(host, "Held: carry on")!.click());
    expect(host.textContent).toContain("Put the rest of the underarm on hold");
    expect(host.textContent).toContain("cut the yarn, leaving a tail to weave in: the sleeve is done");
  });
});
