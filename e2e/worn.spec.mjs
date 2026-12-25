import { test, expect } from "playwright/test";

/*
 * The sweater worn, on a design's page: see src/ui/components/SweaterModel.
 */
test.use({ serviceWorkers: "block" });

test("a sweater is seen worn by somebody its size, from any side, and by itself", async ({ page }) => {
  const worn = [];
  page.on("request", (request) => { if (/\/(shapes|bodies)\//.test(request.url())) worn.push(new URL(request.url()).pathname); });
  await page.goto("#/sweater/feline-raglan?size=4xl");
  const canvas = page.locator(".sweater-model canvas");
  await expect(canvas).toBeVisible({ timeout: 30_000 });
  const views = page.getByRole("group", { name: "How the sweater is seen" });
  const body = views.getByRole("button", { name: "Body", exact: true });
  await expect(body).toHaveAttribute("aria-pressed", "true");
  expect(worn.some((path) => /\/shapes\/[0-9a-f]{12}\.bin$/.test(path))).toBe(true);
  expect(worn.some((path) => path.endsWith("/bodies/146.bin"))).toBe(true);

  /** What the stage shows once it has come to rest: the same twice running. */
  const seen = async () => {
    let last = await canvas.screenshot();
    await expect.poll(async () => {
      const now = await canvas.screenshot();
      const still = now.equals(last);
      last = now;
      return still;
    }, { timeout: 20_000 }).toBe(true);
    return last;
  };
  const fromTheFront = await seen();
  await views.getByRole("button", { name: "Back", exact: true }).click();
  await expect.poll(async () => (await seen()).equals(fromTheFront), { timeout: 20_000 }).toBe(false);
  await views.getByRole("button", { name: "Front", exact: true }).click();
  await expect.poll(async () => (await seen()).equals(fromTheFront), { timeout: 20_000 }).toBe(true);

  await body.click();
  await expect(body).toHaveAttribute("aria-pressed", "false");
  await expect.poll(async () => (await seen()).equals(fromTheFront), { timeout: 20_000 }).toBe(false);
});
