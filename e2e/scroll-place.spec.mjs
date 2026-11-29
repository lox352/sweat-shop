/**
 * The chart scrolled by place (see ui/chart/place, and scroll-modes): a way
 * there and back by the same scrolls ends with the chart just where it
 * began, whatever closed up and opened on the way.
 *
 * As the chart scrolls now it need not. Down Hamefarin's body past the
 * underarm and back - the stitches left out of the Body view closing up on
 * the way down, and opening again on the way back - it came to rest 190
 * pixels to one side of where it set off, which is what scrolling by place
 * was made to put right.
 */
import { test, expect } from "playwright/test";
import { cellOnScreen, hamefarin, instrument, open, settled } from "./scroll/scenarios.mjs";

/** The last of the twelve stitches cast on at Hamefarin's first underarm, in a medium: the left-hand end of the tear in its Body view. */
const underarm = 21306;

/** The box scrolled by `dx` and `dy` a little each frame, as a drag or a wheel scrolls it, and let come to rest. */
const scrollBy = async (page, dx, dy) => {
  await page.locator(".chart-scroll").evaluate(async (box, { dx, dy }) => {
    const frames = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 20);
    for (let k = 0; k < frames; k++) {
      await new Promise((done) => requestAnimationFrame(done));
      box.scrollLeft += dx / frames;
      box.scrollTop += dy / frames;
    }
  }, { dx, dy });
  await settled(page, { quiet: 500 });
};

/** Where the stitches under a grid of points across the box are on screen, and how many lines show. */
const seen = (page, ids) =>
  page.evaluate((ids) => {
    const view = window.__chartViews.at(-1);
    const sheet = document.querySelector(".chart-sheets").getBoundingClientRect();
    const box = document.querySelector(".chart-scroll").getBoundingClientRect();
    const bottom = Math.min(box.bottom, innerHeight);
    const found = ids ?? [];
    if (!ids) {
      for (const fx of [0.1, 0.3, 0.5, 0.7, 0.9]) {
        for (const fy of [0.2, 0.4, 0.6, 0.8]) {
          const id = view.stitchAt(box.left + box.width * fx, box.top + (bottom - box.top) * fy);
          if (id !== undefined && id !== null && !found.includes(id)) found.push(id);
        }
      }
    }
    const probe = view.probe();
    return {
      ids: found,
      at: found.map((id) => {
        const cell = view.cellOnSheet(id);
        return cell ? [sheet.left + cell.x, sheet.top + cell.y] : null;
      }),
      lines: `${probe.columnsShowing}x${probe.rowsShowing}`,
      place: probe.place,
    };
  }, ids);

test("scrolled by place, the chart comes back to just where it was by the way it went", async ({ page, context }) => {
  // A dozen scrolls, each let come to rest: a quarter of a minute here, and more on a slower machine.
  test.setTimeout(120_000);
  await instrument(context);
  // Set to scroll by place, as the panel leaves it on a device: read as the page loads.
  await context.addInitScript(() => {
    try {
      localStorage.setItem("sweat-shop-scroll-modes", JSON.stringify({ scroll: "place" }));
    } catch {
      // No storage: the chart scrolls as it does now, and the test says so below.
    }
  });
  // Where the body is joined in the round: the sleeves' stitches, left out of the Body view, are a tear down the yoke above the underarm.
  await open(page, { choices: hamefarin, progress: 21900, knitting: true });
  // The tear put across the middle of the box, the underarm's cast-on just below its top: what closes on the way down then closes about the middle.
  for (let go = 0; go < 4; go++) {
    const at = await cellOnScreen(page, underarm);
    expect(at.x, "the underarm's cast-on drawn").toBeDefined();
    const [dx, dy] = [at.x - (at.box.left + at.box.right) / 2 + 30, at.y - at.box.top - 78];
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) break;
    await scrollBy(page, dx, dy);
  }
  const start = await seen(page);
  expect(start.place, "scrolling by place").toBeTruthy();
  expect(start.ids.length, "stitches to watch").toBeGreaterThanOrEqual(3);

  let closed = 0;
  // Each way kept clear of the chart's edges, where a scroll is stopped short and has no way back.
  for (const [dx, dy] of [[0, 260], [0, -260], [-150, 0], [120, 200], [0, 500]]) {
    const before = await seen(page, start.ids);
    await scrollBy(page, dx, dy);
    const there = await seen(page, start.ids);
    if (there.lines !== before.lines) closed++;
    await scrollBy(page, -dx, -dy);
    const back = await seen(page, start.ids);
    expect(back.lines, `the lines showing, there ${dx}, ${dy} and back`).toBe(before.lines);
    back.at.forEach((at, k) => {
      expect(at, `stitch ${start.ids[k]} drawn, there ${dx}, ${dy} and back`).not.toBeNull();
      expect(Math.abs(at[0] - before.at[k][0]), `stitch ${start.ids[k]} across, there ${dx}, ${dy} and back`).toBeLessThan(0.5);
      expect(Math.abs(at[1] - before.at[k][1]), `stitch ${start.ids[k]} down, there ${dx}, ${dy} and back`).toBeLessThan(0.5);
    });
  }
  // Lines closed up or opened on the way, or it would have come back whatever it did.
  expect(closed, "ways there on which the lines showing changed").toBeGreaterThan(0);
});
