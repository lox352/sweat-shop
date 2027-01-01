import { expect, test } from "playwright/test";

/*
 * Changing a colourway's wools: see Customise. What a wool chosen does to the
 * jumper on the stage is seen in its pictures, with the page's clock held, so
 * that a pulse of half a second can be looked at half way.
 */
const pictured = async (page) => {
  const { x, y, width, height } = await page.locator(".stage .sweater-canvas canvas").boundingBox();
  // Clear of the shadow that a card throws on to the stage, from under it on a phone and from beside it on a wide screen.
  const edge = 60;
  return (await page.screenshot({ clip: { x: x + edge, y, width: width - 2 * edge, height: height - edge } })).toString("base64");
};

/** A design's page, the felines' to begin with, with its wools up to be changed. */
const changeWool = async (page, design = "feline-raglan") => {
  await page.goto(`#/sweater/${design}?tab=colours`);
  await page.locator(".pages-foot").getByRole("button", { name: /^Change wool/ }).click();
  return page.getByRole("dialog", { name: "Customise the colours" });
};
/** One of the jumper's wools, on the strip of them; and what the card says is being changed. */
const wool = (page, name) => page.getByRole("group", { name: "Your wools" }).getByRole("button", { name, exact: true });
const changing = (page) => page.locator(".shades-yarn strong");

// The night sky's white is in none of its stitches: it is what its constellations are embroidered in.
for (const [design, name] of [["feline-raglan", "Poppy 524"], ["sky-raglan", "White 304"]]) test(`a wool chosen pulses once on the jumper, and the others keep their colours: ${name}`, async ({ page }) => {
  await page.clock.install();
  await changeWool(page, design);
  await expect(page.locator(".stage .sweater-canvas canvas")).toBeVisible();
  // Until the jumper is whole and still.
  let last;
  await expect
    .poll(async () => {
      const [before, now] = [last, (last = await pictured(page))];
      return before === now && now.length > 20000;
    }, { timeout: 30000 })
    .toBe(true);
  const still = last;
  await page.clock.pauseAt(new Date(Date.now() + 3600_000));
  await wool(page, name).click();
  /*
   * On by a jump, not a frame at a time: every frame of the jumper is drawn
   * by the processor where there is nothing else to draw it, a second and a
   * half each, and only the one half way is wanted, and the last.
   */
  await page.clock.runFor(32);
  await page.clock.fastForward(300);
  await page.clock.runFor(16);
  expect((await pictured(page)) === still, "it pulses").toBe(false);
  // And is over: the jumper is as it was, every wool of it, while the shades are chosen from.
  await page.clock.fastForward(1000);
  await page.clock.runFor(16);
  await expect(changing(page)).toHaveText(name);
  expect((await pictured(page)) === still, "it is as it was").toBe(true);
});

test("shades are looked at from three distances, and the one marked, or pinched on, stays in sight", async ({ page, isMobile }) => {
  const shades = await changeWool(page);
  await wool(page, "Poppy 524").click();
  const [farther, nearer] = ["See more shades", "See the shades larger"].map((name) => shades.getByRole("button", { name }));
  const tile = (name) => shades.locator(".shade-card").getByRole("button", { name, exact: true });
  // It opens near enough to tap, each with its number, on the shade the wool is in.
  await expect(tile("Poppy 524")).toHaveText("524");
  await expect(tile("Poppy 524")).toHaveAttribute("aria-pressed", "true");
  await expect(tile("Poppy 524")).toBeInViewport({ ratio: 1 });
  // Nearer, with its name; and as near as it goes.
  await nearer.click();
  await expect(tile("Poppy 524")).toHaveText("Poppy524");
  await expect(tile("Poppy 524")).toBeInViewport({ ratio: 1 });
  await expect(nearer).toBeDisabled();
  // Every one of them at once; and a finger slid over them tries the one it is on, and takes the one it is let go on.
  await farther.click();
  await farther.click();
  await expect(farther).toBeDisabled();
  await expect(shades.locator(".shade")).toHaveCount(227);
  for (const at of [0, 226]) await expect(shades.locator(".shade").nth(at)).toBeInViewport({ ratio: 1 });
  const middle = async (name) => {
    const { x, y, width, height } = await tile(name).boundingBox();
    return [x + width / 2, y + height / 2];
  };
  const [from, to] = [await middle("Scarlet 500"), await middle("Moorit 108, not in stock")];
  await page.mouse.move(...from);
  await page.mouse.down();
  await expect(shades.locator(".shade-under")).toHaveText("Scarlet");
  await page.mouse.move(...to, { steps: 5 });
  await expect(shades.locator(".shade-under")).toHaveText("Moorit");
  await expect(shades.getByRole("button", { name: "Take back the last change" })).toHaveCount(0);
  await page.mouse.up();
  await expect(shades.locator(".shade-under")).toHaveCount(0);
  await expect(changing(page)).toHaveText("Moorit 108");
  await expect(shades.locator(".shades-foot")).toContainText("not in stock");
  await expect(wool(page, "Moorit 108")).toHaveAttribute("aria-pressed", "true");
  if (!isMobile) return;
  // Pinched, it comes nearer about the fingers, and the first of them to come down has tried nothing.
  const [x, y] = await middle("Scarlet 500");
  const cdp = await page.context().newCDPSession(page);
  const fingers = (type, ...points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points.map((px, id) => ({ x: px, y, id })) });
  await fingers("touchStart", x - 30);
  await fingers("touchStart", x - 30, x + 30);
  for (const apart of [34, 38, 42]) await fingers("touchMove", x - apart, x + apart);
  await fingers("touchEnd");
  await expect(tile("Scarlet 500")).toHaveText("500");
  await expect(tile("Scarlet 500")).toBeInViewport({ ratio: 1 });
  await expect(changing(page)).toHaveText("Moorit 108");
});

test("another yarn opens at the shade nearest to the wool, which is offered; and each wool keeps its own yarn", async ({ page }) => {
  const shades = await changeWool(page);
  await wool(page, "Poppy 524").click();
  const foot = shades.locator(".shades-foot");
  const change = foot.getByRole("button", { name: /Spindrift|Jumper Weight/ });
  await change.click();
  // Those as thick as the pattern's come first, all of them together before any; and the rest say what they would do.
  const headings = shades.getByRole("heading", { level: 3 });
  await expect(headings.first()).toHaveText("As thick as this pattern's: jumper weight");
  await expect(headings.nth(1)).toContainText("would change your tension");
  await expect(shades.locator(".yarn-row").first()).toContainText("484 shades");
  await shades.getByRole("button", { name: /^2ply Jumper Weight Jamieson & Smith/ }).click();
  const nearest = shades.locator(".shade-card").getByRole("button", { name: "Orangey Red 9097", exact: true });
  await expect(nearest).toBeInViewport({ ratio: 1 });
  await expect(foot).toContainText("Closest in Jamieson & Smith 2ply Jumper Weight");
  // Offered, not taken.
  await expect(wool(page, "Poppy 524")).toHaveCount(1);
  await foot.getByRole("button", { name: "Try it" }).click();
  await expect(nearest).toHaveAttribute("aria-pressed", "true");
  await expect(wool(page, "Orangey Red 9097")).toHaveCount(1);
  // Another wool is at its own yarn's card; and so is this one, gone back to, with the pattern's wool a tap away.
  await wool(page, "Yellow Ochre 230").click();
  await expect(foot).toContainText("Jamieson's Spindrift");
  await wool(page, "Orangey Red 9097").click();
  await expect(nearest).toBeInViewport({ ratio: 1 });
  await change.click();
  await shades.getByRole("button", { name: "Back to the pattern's wool" }).click();
  await expect(changing(page)).toHaveText("Poppy 524");
  await expect(shades.locator(".shade-card").getByRole("button", { name: "Poppy 524", exact: true })).toBeInViewport({ ratio: 1 });
});

/** The jumper on its stage to be picked on: where its cat is, which is all of one wool; a place past its shoulder, where there is none; and the middle of the glass. */
const picking = async (page) => {
  // Still at once when it is let go, since every frame it drifts on for has to be drawn: see the pulse's test.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await changeWool(page);
  const glass = page.getByRole("button", { name: /^A closer look/ });
  await expect(glass).toBeVisible({ timeout: 30000 });
  const { x, y, width, height } = await page.locator(".stage .sweater-canvas").boundingBox();
  const at = await glass.boundingBox();
  await expect(changing(page)).toHaveText("Yellow Ochre 230");
  return { glass, cat: [x + width / 2, y + height * 0.55], nothing: [x + width * 0.03, y + height * 0.1], lies: [at.x + at.width / 2, at.y + at.height / 2] };
};

test("a wool is picked with the glass dragged over the jumper, and none where there is none", async ({ page, isMobile }) => {
  test.setTimeout(120_000);
  const { glass, cat, nothing, lies } = await picking(page);
  const lens = page.locator(".glass-lens");
  const named = page.locator(".glass-name");
  // Only tapped, it says what it is for.
  await glass.click();
  await expect(page.locator(".glass-tip")).toHaveText("Drag me onto the jumper");
  await page.mouse.move(...lies);
  await page.mouse.down();
  await page.mouse.move(...nothing);
  await expect(named).toHaveText("No wool here");
  await page.mouse.up();
  await expect(lens).toHaveCount(0);
  await expect(changing(page)).toHaveText("Yellow Ochre 230");
  await page.mouse.move(...lies);
  await page.mouse.down();
  await page.mouse.move(...cat);
  await expect(named).toHaveText("Poppy");
  // What is about the middle of it is drawn in it: the cat's own red.
  const middle = await lens.evaluate((canvas) => [...canvas.getContext("2d").getImageData(canvas.width / 2 - 10, canvas.height / 2 - 10, 20, 20).data].reduce((sums, part, at) => ((sums[at % 4] += part / 400), sums), [0, 0, 0, 0]));
  expect(middle[0], `the lens shows ${middle}`).toBeGreaterThan(middle[1] * 2);
  await page.mouse.up();
  await expect(changing(page)).toHaveText("Poppy 524");
  await expect(wool(page, "Poppy 524")).toHaveAttribute("aria-pressed", "true");
  if (isMobile) {
    // Under a finger it would not be seen: it is held over it, and what is in the middle of it is what is picked.
    await wool(page, "Yellow Ochre 230").click();
    const cdp = await page.context().newCDPSession(page);
    const finger = (type, ...at) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: at.length ? [{ x: at[0], y: at[1] }] : [] });
    await finger("touchStart", ...lies);
    await finger("touchMove", cat[0], cat[1] + 48);
    const { y: top, height: tall } = await lens.boundingBox();
    expect(Math.abs(top + tall / 2 - cat[1])).toBeLessThan(2);
    await finger("touchEnd");
    await expect(changing(page)).toHaveText("Poppy 524");
  }
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await expect(glass).toHaveCount(0);
});

test("a wool is picked by a tap on the jumper, and a drag turns it and picks nothing", async ({ page }) => {
  test.setTimeout(120_000);
  const { cat } = await picking(page);
  const before = await pictured(page);
  const drag = async (from, to) => {
    await page.mouse.move(from, cat[1]);
    await page.mouse.down();
    await page.mouse.move(to, cat[1]);
    await page.mouse.up();
  };
  await drag(cat[0], cat[0] + 60);
  await expect(changing(page)).toHaveText("Yellow Ochre 230");
  expect((await pictured(page)) === before, "it turned").toBe(false);
  // Back round, for the cat to be where it was.
  await drag(cat[0] + 60, cat[0]);
  await page.mouse.click(...cat);
  await expect(changing(page)).toHaveText("Poppy 524");
});

test("the chart takes the stage to pick a wool on, the jumper small in its corner; and a change can be taken back", async ({ page }) => {
  const customise = await changeWool(page);
  const tile = (name) => customise.locator(".shade-card").getByRole("button", { name, exact: true });
  await wool(page, "Poppy 524").click();
  await tile("Scarlet 500").click();
  await expect(wool(page, "Scarlet 500")).toHaveCount(1);
  const jumper = page.locator(".stage .sweater-canvas");
  const { width } = await jumper.boundingBox();
  await page.getByRole("button", { name: "Chart", exact: true }).click();
  await expect(page.locator(".stage .chart-sheets")).toBeVisible();
  await expect.poll(async () => (await jumper.boundingBox()).width).toBeLessThan(width / 2);
  await expect(page.getByRole("button", { name: /^A closer look/ })).toHaveCount(0);
  // Another wool is gone to on it, and a stitch of it is that wool picked.
  await wool(page, "Yellow Ochre 230").click();
  await expect(changing(page)).toHaveText("Yellow Ochre 230");
  await wool(page, "Scarlet 500").click();
  await page.getByRole("button", { name: "Back to the jumper" }).click();
  await expect.poll(async () => (await jumper.boundingBox()).width).toBe(width);
  // Taken back, the shades are at the one it is in again, wherever they had got to.
  await customise.locator(".shades-scrolled").evaluate((shades) => (shades.scrollTop = shades.scrollHeight));
  await expect(tile("Poppy 524")).not.toBeInViewport();
  await customise.getByRole("button", { name: "Take back the last change" }).click();
  await expect(wool(page, "Poppy 524")).toHaveAttribute("aria-pressed", "true");
  await expect(tile("Poppy 524")).toBeInViewport({ ratio: 1 });
  await expect(customise.getByRole("button", { name: "Take back the last change" })).toHaveCount(0);
});
