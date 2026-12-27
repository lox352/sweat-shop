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

test("a wool chosen pulses once on the jumper, and the others keep their colours", async ({ page }) => {
  await page.clock.install();
  await page.goto("#/sweater/feline-raglan?tab=colours");
  await page.locator(".pages-foot").getByRole("button", { name: /^Change wool/ }).click();
  const customise = page.getByRole("dialog", { name: "Customise the colours" });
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
  await page.clock.runFor(32);
  await page.clock.runFor(300);
  expect((await pictured(page)) === still, "it pulses").toBe(false);
  // And is over: the jumper is as it was, every wool of it, while the shades are chosen from.
  await page.clock.runFor(1000);
  await expect(page.getByRole("dialog", { name: /^Wool for / })).toBeVisible();
  expect((await pictured(page)) === still, "it is as it was").toBe(true);
});
