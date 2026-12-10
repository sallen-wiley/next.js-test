import { describe, expect, it } from "vitest";
import { classicTheme, modernTheme } from "@wiley/mui-themes";
import { themeNames, themes } from "./index";

describe("shared themes", () => {
  it("preserves the existing corporate theme IDs", () => {
    expect(themes.wiley).toBe(classicTheme);
    expect(themes.wiley2025).toBe(modernTheme);
  });

  it("does not select the removed Sage theme", () => {
    expect(themeNames).not.toContain("sage");
  });
});
