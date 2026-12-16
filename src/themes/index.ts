import {
  defaultTheme,
  classicTheme as wileyTheme,
  modernTheme as wiley2025Theme,
  phenomTheme,
  phenomXResearchExchangeTheme,
  researchexchangeTheme,
  rpmTheme,
} from "@wiley/mui-themes";

// Available themes with different typography approaches
export const themes = {
  default: defaultTheme,
  wiley: wileyTheme,
  wiley2025: wiley2025Theme,
  phenom: phenomTheme,
  phenomXResearchExchange: phenomXResearchExchangeTheme,
  researchexchange: researchexchangeTheme,
  rpm: rpmTheme,
};

// Helper to get theme by name with fallback
export const getTheme = (themeName: keyof typeof themes = "wiley") => {
  return themes[themeName] || themes.wiley;
};

// Available theme names
export const themeNames = Object.keys(themes) as Array<keyof typeof themes>;

export {
  defaultTheme,
  wileyTheme,
  wiley2025Theme,
  phenomTheme,
  phenomXResearchExchangeTheme,
  researchexchangeTheme,
  rpmTheme,
};
export default themes;
