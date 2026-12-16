import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const baseUrl = process.env.ROUTE_TEST_URL || "http://localhost:3000";
const channel = process.env.PLAYWRIGHT_BROWSER_CHANNEL || undefined;

async function findPageFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await findPageFiles(entryPath));
    } else if (entry.name === "page.tsx") {
      files.push(entryPath);
    }
  }

  return files;
}

function pageFileToRoute(pageFile) {
  const appDirectory = path.join(process.cwd(), "src", "app");
  const relativeDirectory = path.dirname(path.relative(appDirectory, pageFile));

  if (relativeDirectory === ".") {
    return "/";
  }

  const routeSegments = relativeDirectory
    .split(path.sep)
    .filter((segment) => segment && !segment.startsWith("(") && !segment.endsWith(")"))
    .map((segment) => {
      if (segment.startsWith("[") && segment.endsWith("]")) {
        return "sample";
      }
      return segment;
    });

  return `/${routeSegments.join("/")}`;
}

const pageFiles = await findPageFiles(path.join(process.cwd(), "src", "app"));
const routes = [...new Set(pageFiles.map(pageFileToRoute))].sort();
const browser = await chromium.launch({ channel });
const failures = [];

try {
  for (const route of routes) {
    const page = await browser.newPage();
    const errors = [];

    const consoleHandler = (message) => {
      if (message.type() === "error") {
        errors.push(`console: ${message.text()}`);
      }
    };
    const pageErrorHandler = (error) => {
      errors.push(`page: ${error.message}`);
    };

    page.on("console", consoleHandler);
    page.on("pageerror", pageErrorHandler);

    let status;
    try {
      const response = await page.goto(`${baseUrl}${route}`, {
        waitUntil: "networkidle",
        timeout: 30000,
      });
      status = response?.status();
      await page.waitForTimeout(1000);
    } catch (error) {
      errors.push(`navigation: ${error.message}`);
    } finally {
      page.off("console", consoleHandler);
      page.off("pageerror", pageErrorHandler);
      await page.close();
    }

    if (!status || status >= 400) {
      errors.push(`HTTP ${status || "unknown"}`);
    }

    if (errors.length) {
      failures.push({ route, errors: [...new Set(errors)] });
    }
  }
} finally {
  await browser.close();
}

if (failures.length) {
  const report = failures.map(({ route, errors }) =>
    `${route}\n${errors.map((error) => `  - ${error}`).join("\n")}`,
  ).join("\n");
  assert.fail(`Route runtime smoke check failed:\n${report}`);
}

console.log(`Route runtime smoke check passed for ${routes.length} pages.`);
