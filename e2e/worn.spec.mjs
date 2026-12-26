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
