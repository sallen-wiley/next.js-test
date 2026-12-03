import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseUrl = process.env.APPEARANCE_TEST_URL || "http://localhost:3000";
const channel = process.env.PLAYWRIGHT_BROWSER_CHANNEL || undefined;
const browser = await chromium.launch({ channel });

try {
  const page = await browser.newPage();
  await page.goto(`${baseUrl}/kitchen-sink`);
  await page.getByRole("button", { name: /^theme:/i }).click();
  await page.getByRole("menuitem", { name: /Wiley Professional academic theme/i }).click();
  await page.waitForURL(/theme=wiley(?:&|$)/);
  const wileyColor = await page.getByRole("button", { name: /^theme:/i })
    .evaluate((button) => getComputedStyle(button).color);

  for (const [theme, label] of [
    ["wiley2025", "Wiley 2025"],
    ["researchexchange", "Research Exchange"],
  ]) {
    await page.goto(`${baseUrl}/kitchen-sink?theme=${theme}`);
    await page.getByRole("button", { name: new RegExp(`^theme:\\s*${label}$`, "i") })
      .waitFor({ timeout: 10000 });
    assert.equal(await page.evaluate(() => localStorage.getItem("app-theme")), theme);
    if (theme === "wiley2025") {
      const color = await page.getByRole("button", { name: /^theme:/i })
        .evaluate((button) => getComputedStyle(button).color);
      assert.notEqual(color, wileyColor);
    }
  }
  await page.goto(`${baseUrl}/kitchen-sink?theme=invalid`);
  await page.getByRole("button", { name: /^theme:\s*Research Exchange$/i })
    .waitFor({ timeout: 10000 });
  assert.equal(await page.evaluate(() => localStorage.getItem("app-theme")), "researchexchange");
  console.log("Appearance URL navigation passed");
} finally {
  await browser.close();
}
