import assert from "node:assert/strict";
import { chromium } from "playwright";
import dotenv from "dotenv";

dotenv.config({ path: [".env.local", ".env"], quiet: true });

const baseUrl = process.env.APPEARANCE_TEST_URL || "http://localhost:3000";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.ok(supabaseUrl, "NEXT_PUBLIC_SUPABASE_URL is required for the mocked session");
const user = {
  id: "00000000-0000-4000-8000-000000000001",
  aud: "authenticated",
  role: "authenticated",
  email: "theme-test@example.invalid",
  app_metadata: {},
  user_metadata: {},
  created_at: "2026-01-01T00:00:00Z",
};
const expiresAt = Math.floor(Date.now() / 1000) + 3600;
const manuscript = {
  id: "00000000-0000-4000-8000-000000000002",
  title: "Theme switching regression manuscript",
  authors: ["Test Author"],
  article_type: "Research Article",
  journal: "Test Journal",
  submission_date: "2026-01-01T00:00:00Z",
  status: "awaiting_reviewers",
  manuscript_tags: [],
};
const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const session = {
  access_token: `${encode({ alg: "HS256", typ: "JWT" })}.${encode({
    sub: user.id,
    aud: "authenticated",
    role: "authenticated",
    exp: expiresAt,
  })}.test-signature`,
  refresh_token: "test-refresh-token",
  expires_at: expiresAt,
  expires_in: 3600,
  token_type: "bearer",
  user,
};
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_BROWSER_CHANNEL || undefined,
});

try {
  const context = await browser.newContext();
  await context.addCookies([
    {
      name: `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`,
      value: `base64-${encode(session)}`,
      url: baseUrl,
    },
  ]);
  // All Supabase traffic stays in the test; no real session or data is used.
  await context.route(`${new URL(supabaseUrl).origin}/**`, async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    await route.fulfill({
      json: path.endsWith("/user")
        ? user
        : path.endsWith("/user_profiles")
          ? { ...user, full_name: "Theme Test", role: "designer", is_active: true }
          : path.endsWith("/user_manuscripts") &&
              url.searchParams.get("select")?.includes("manuscripts")
            ? [{
                role: "editor",
                assigned_date: manuscript.submission_date,
                manuscripts: manuscript,
              }]
            : [],
    });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (error) => {
    errors.push(error.message);
    console.error("Browser render error:", error.message);
  });
  const settings = page.getByRole("button", { name: "theme settings", exact: true });
  const assertCardBackground = async () => {
    const footer = page.getByText("Journal:", { exact: true }).locator("..").locator("..");
    const background = await footer.evaluate((element) => getComputedStyle(element).backgroundColor);
    const expected = await page.locator("body").evaluate((element) => getComputedStyle(element).backgroundColor);
    assert.equal(background, expected, "Article footer should use background.default");
  };
  await page.goto(baseUrl);
  await page.getByRole("link", { name: "Reviewer Invitation Dashboard", exact: true }).click();
  await page.waitForURL(/\/reviewer-dashboard$/);
  await page.getByText(manuscript.title, { exact: true }).waitFor();
  await assertCardBackground();
  await settings.click();
  await page.getByText("Current: Phenom", { exact: true }).waitFor();
  console.log("Dashboard defaults to Phenom");
  await page.keyboard.press("Escape");
  for (const [theme, label, description] of [
    ["default", "Default", "Standard Material-UI theme"],
    ["rpm", "RPM", "Research & Publishing Management"],
    [
      "phenomXResearchExchange",
      "Phenom X Research Exchange",
      "Combined Phenom and Research Exchange theme",
    ],
    ["sage", "Sage", "Nature-inspired with serif headings"],
    ["researchexchange", "Research Exchange", "Clean, modern research platform"],
    ["phenom", "Phenom", "Modern, vibrant theme"],
    ["wiley2025", "Wiley 2025", "2025 brand refresh"],
    ["wiley", "Wiley", "Professional academic theme"],
  ]) {
    await settings.click();
    await page.getByRole("menuitem", { name: new RegExp(`${label} ${description}`, "i") }).click();
    await page.waitForURL(new RegExp(`theme=${theme}(?:&|$)`));
    await page.getByText(manuscript.title, { exact: true }).waitFor();
    await assertCardBackground();
    assert.equal(await page.evaluate(() => localStorage.getItem("app-theme")), theme);
    await settings.click();
    await page.getByText(`Current: ${label}`, { exact: true }).first().waitFor();
    await page.getByRole("menuitem", { name: "Dark Always use dark mode", exact: true }).click();
    await page.waitForURL(/mode=dark(?:&|$)/);
    await page.waitForFunction(() => document.documentElement.getAttribute("data-dark") !== null);
    await page.getByText(manuscript.title, { exact: true }).waitFor();
    await assertCardBackground();
    await settings.click();
    await page.getByRole("menuitem", { name: "Light Always use light mode", exact: true }).click();
    await page.waitForURL(/mode=light(?:&|$)/);
    await page.waitForFunction(() => document.documentElement.getAttribute("data-light") !== null);
    await page.getByText(manuscript.title, { exact: true }).waitFor();
    await assertCardBackground();
    assert.deepEqual(errors, [], `Render errors after switching ${theme} and its color modes`);
    console.log(`Passed: ${label} (light/dark)`);
  }
  console.log("Dashboard manual theme switching passed");
} finally {
  await browser.close();
}
