import { expect, test } from "@playwright/test";

test("middle preview scrolls with the wheel after dismissing the real intro", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/dev/studio-seed?fixture=full&designGate=1");
  await page.getByRole("button", { name: "Nur notwendige", exact: true }).click();
  const frame = page.locator(".pb-design-center iframe");
  await expect.poll(() => frame.evaluate((el: HTMLIFrameElement) =>
    (el.contentDocument?.scrollingElement?.scrollHeight ?? 0) >
    (el.contentWindow?.innerHeight ?? Infinity)
  )).toBe(true);
  // Do not skip the intro via sessionStorage: its input lock caused the bug.
  await page.getByRole("button", { name: "Jetzt auswählen" }).click();
  await page.locator(".pb-splash-intro").waitFor({ state: "detached" });
  await frame.hover();
  await page.mouse.wheel(0, 600);
  await expect.poll(() => frame.evaluate((el: HTMLIFrameElement) =>
    el.contentWindow?.scrollY ?? 0
  )).toBeGreaterThan(100);
});
