import { test, expect } from "playwright/test";

/*
 * The sweater worn, on a design's page: see src/ui/components/SweaterModel.
 */
test.use({ serviceWorkers: "block" });

test("a sweater is seen worn by somebody its size, and turned by hand to any side", async ({ page }) => {
  const worn = [];
  page.on("request", (request) => { if (/\/(shapes|bodies)\//.test(request.url())) worn.push(new URL(request.url()).pathname); });
  await page.goto("#/sweater/feline-raglan?size=4xl");
  const canvas = page.locator(".sweater-model canvas");
  await expect(canvas).toBeVisible({ timeout: 30_000 });
  expect(worn.some((path) => /\/shapes\/[0-9a-f]{12}\.bin$/.test(path))).toBe(true);
  expect(worn.some((path) => path.endsWith("/bodies/146.bin"))).toBe(true);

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
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();
  // Turned, whether or not it has come to rest yet.
  await expect.poll(async () => (await canvas.screenshot()).equals(fromTheFront), { timeout: 20_000 }).toBe(false);
  // Nothing is drawn over it but what it is.
  await expect(page.locator(".stage").getByRole("button")).toHaveCount(0);
});
