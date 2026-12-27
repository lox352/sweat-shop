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

/** The felines' page, with their wools up to be changed. */
const changeWool = async (page) => {
  await page.goto("#/sweater/feline-raglan?tab=colours");
  await page.locator(".pages-foot").getByRole("button", { name: /^Change wool/ }).click();
  return page.getByRole("dialog", { name: "Customise the colours" });
};

test("a wool chosen pulses once on the jumper, and the others keep their colours", async ({ page }) => {
  await page.clock.install();
  const customise = await changeWool(page);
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
  await customise.locator(".customise-wool").nth(1).click();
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
  await expect(page.getByRole("dialog", { name: /^Wool for / })).toBeVisible();
  expect((await pictured(page)) === still, "it is as it was").toBe(true);
});

test("shades are looked at from three distances, and the one marked, or pinched on, stays in sight", async ({ page, isMobile }) => {
  const customise = await changeWool(page);
  await customise.getByRole("button", { name: "Poppy (524)" }).click();
  const shades = page.getByRole("dialog", { name: "Wool for Poppy" });
  const [farther, nearer] = ["See more shades", "See the shades larger"].map((name) => shades.getByRole("button", { name }));
  const tile = (name) => shades.getByRole("button", { name, exact: true });
  // It opens near enough to tap, each with its number, on the shade the wool is in.
  await expect(tile("Poppy 524")).toHaveText("524");
  await expect(tile("Poppy 524")).toHaveAttribute("aria-pressed", "true");
  await expect(tile("Poppy 524")).toBeInViewport({ ratio: 1 });
  // Nearer, with its name; and as near as it goes.
  await nearer.click();
  await expect(tile("Poppy 524")).toHaveText("Poppy524");
  await expect(tile("Poppy 524")).toBeInViewport({ ratio: 1 });
  await expect(nearer).toBeDisabled();
  // Every one of them at once; and a finger slid over them tries the one it is on.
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
  await page.mouse.up();
  await expect(shades.locator(".shade-under")).toHaveCount(0);
  await expect(shades.locator(".shades-foot")).toContainText("Moorit 108");
  await expect(shades.locator(".shades-foot")).toContainText("not in stock");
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
  await expect(shades.locator(".shades-foot")).toContainText("Moorit 108");
});

test("another yarn opens at the shade nearest to the wool, which is offered; and each wool keeps its own yarn", async ({ page }) => {
  const customise = await changeWool(page);
  await customise.getByRole("button", { name: "Poppy (524)" }).click();
  const shades = page.getByRole("dialog", { name: "Wool for Poppy" });
  const foot = shades.locator(".shades-foot");
  const change = foot.getByRole("button", { name: /Spindrift|Jumper Weight/ });
  await change.click();
  // Those as thick as the pattern's come first, all of them together before any; and the rest say what they would do.
  const headings = shades.getByRole("heading", { level: 3 });
  await expect(headings.first()).toHaveText("As thick as this pattern's: jumper weight");
  await expect(headings.nth(1)).toContainText("would change your tension");
  await expect(shades.locator(".yarn-row").first()).toContainText("484 shades");
  await shades.getByRole("button", { name: /^2ply Jumper Weight Jamieson & Smith/ }).click();
  const nearest = shades.getByRole("button", { name: "Orangey Red 9097", exact: true });
  await expect(nearest).toBeInViewport({ ratio: 1 });
  await expect(foot).toContainText("Closest in Jamieson & Smith 2ply Jumper Weight");
  // Offered, not tried.
  await expect(foot.getByRole("button", { name: "Use it" })).toHaveCount(0);
  await foot.getByRole("button", { name: "Try it" }).click();
  await expect(nearest).toHaveAttribute("aria-pressed", "true");
  await foot.getByRole("button", { name: "Use it" }).click();
  await expect(customise.getByRole("button", { name: "Orangey Red (9097)" })).toHaveCount(1);
  await expect(customise.getByRole("button", { name: "Yellow Ochre (230)" })).toHaveCount(1);
  // Opened again it is at its own yarn's card, and the pattern's wool is a tap away.
  await customise.getByRole("button", { name: "Orangey Red (9097)" }).click();
  const again = page.getByRole("dialog", { name: "Wool for Orangey Red" });
  await expect(again.getByRole("button", { name: "Orangey Red 9097", exact: true })).toBeInViewport({ ratio: 1 });
  await again.locator(".shades-yarn").click();
  await again.getByRole("button", { name: "Back to the pattern's wool" }).click();
  await expect(customise.getByRole("button", { name: "Poppy (524)" })).toHaveCount(1);
});
