import { test, expect } from "playwright/test";

/*
 * The sweater worn, on a design's page: see src/ui/components/SweaterModel.
 */
test.use({ serviceWorkers: "block" });

test("a sweater is seen worn by somebody its size, and nothing over it but what it is", async ({ page }) => {
  const worn = [];
  page.on("request", (request) => { if (/\/(shapes|bodies)\//.test(request.url())) worn.push(new URL(request.url()).pathname); });
  await page.goto("#/sweater/feline-raglan?size=4xl");
  await expect(page.locator(".sweater-model canvas")).toBeVisible({ timeout: 30_000 });
  expect(worn.some((path) => /\/shapes\/[0-9a-f]{12}\.bin$/.test(path))).toBe(true);
  expect(worn.some((path) => path.endsWith("/bodies/146.bin"))).toBe(true);
  await expect(page.locator(".stage").getByRole("button")).toHaveCount(0);
});

test("a sweater is turned by dragging it", async ({ page }) => {
  // The fewest stitches there are, and still as soon as it is let go: drawn without a graphics card, as these tests are, the largest sweater takes seconds a time, and gliding to rest is many times.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("#/sweater/paul-klee?size=k1");
  const canvas = page.locator(".sweater-model canvas");
  await expect(canvas).toBeVisible({ timeout: 30_000 });
  // As it is first seen, once that is all drawn: the same twice running.
  let fromTheFront = await canvas.screenshot();
  await expect.poll(async () => {
    const now = await canvas.screenshot();
    const still = now.equals(fromTheFront);
    fromTheFront = now;
    return still;
  }, { timeout: 20_000 }).toBe(true);
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2, { steps: 2 });
  await page.mouse.up();
  await expect.poll(async () => (await canvas.screenshot()).equals(fromTheFront), { timeout: 20_000 }).toBe(false);
});

test("another way of making a sweater is seen from where the last was, and another size from the front", async ({ page }) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("#/sweater/paul-klee?size=k1&tab=size");
  const canvas = page.locator(".sweater-model canvas");
  await expect(canvas).toBeVisible({ timeout: 30_000 });
  /** The sweater as it comes to rest: the same twice running. */
  const atRest = async () => {
    let last = await canvas.screenshot();
    await expect.poll(async () => {
      const now = await canvas.screenshot();
      const still = now.equals(last);
      last = now;
      return still;
    }, { timeout: 20_000 }).toBe(true);
    return last;
  };
  /** Until it is drawn as it was then - or, with `not`, otherwise. */
  const drawnAs = (picture, not = false) => expect.poll(async () => (await canvas.screenshot()).equals(picture), { timeout: 20_000 }).toBe(!not);
  // Its badge says which way up and which size it is, over the canvas: out of the pictures.
  await page.addStyleTag({ content: ".stage-badge { visibility: hidden }" });
  const front = await atRest();
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2, { steps: 2 });
  await page.mouse.up();
  await drawnAs(front, true);
  const turned = await atRest();
  await canvas.evaluate((element) => (element.dataset.first = "yes"));

  // The other way up its stitches point the other way; and back again it is just as it was, on the one canvas: nothing has turned it back, or taken it away.
  const construction = page.getByRole("region", { name: "Construction", exact: true });
  await construction.getByText("Bottom up", { exact: true }).click();
  await drawnAs(turned, true);
  await drawnAs(front, true);
  await construction.getByText("Top down", { exact: true }).click();
  await drawnAs(turned);

  // Somebody else is seen from the front; and so is the first again.
  await page.locator(".size-option").nth(3).click();
  await drawnAs(turned, true);
  await atRest();
  await page.locator(".size-option").first().click();
  await drawnAs(front);
  await expect(canvas).toHaveAttribute("data-first", "yes");
});
