import { afterEach, describe, expect, it, vi } from "vitest";

/** The modes as the module reads them on loading, with this address and this remembered. */
const load = async (search: string, saved?: object) => {
  vi.resetModules();
  window.history.replaceState(null, "", `/sweat-shop/${search}`);
  localStorage.clear();
  if (saved) localStorage.setItem("sweat-shop-scroll-modes", JSON.stringify(saved));
  return import("./scroll-modes");
};

describe("how the chart's tiles are kept ready, to compare", () => {
  afterEach(() => {
    localStorage.clear();
    window.history.replaceState(null, "", "/");
  });

  it("is while the box moves unless told otherwise", async () => {
    const { scrollModes } = await load("");
    expect({ ...scrollModes }).toEqual({ keep: "moving" });
  });

  it("takes the address over what was remembered, and what was remembered over the default", async () => {
    expect({ ...(await load("#/project/1/chart?knitting=1&keep=always", { keep: "off" })).scrollModes }).toEqual({ keep: "always" });
    expect({ ...(await load("#/project/1/chart?knitting=1", { keep: "off" })).scrollModes }).toEqual({ keep: "off" });
  });

  it("leaves alone what it doesn't know: a way of keeping them it has not got, or a way of scrolling chosen while there was more than one", async () => {
    const { scrollModes } = await load("?keep=sometimes&scroll=pivot", { keep: "never", scroll: "place", glide: "absorb" });
    expect({ ...scrollModes }).toEqual({ keep: "moving" });
  });

  it("remembers a change and tells whatever listens", async () => {
    const { scrollModes, setScrollMode, onScrollModes } = await load("");
    const told = vi.fn();
    onScrollModes(told);
    setScrollMode("keep", "always");
    expect(scrollModes.keep).toBe("always");
    expect(told).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem("sweat-shop-scroll-modes")!)).toEqual({ keep: "always" });
  });
});
