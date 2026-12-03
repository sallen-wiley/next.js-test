"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import { ThemeProvider as MuiThemeProvider } from "@mui/material/styles";
import { parseAppearanceUrlParams } from "@/lib/appearanceUrlParams";
import { themes, getTheme } from "@/themes";
import type { Theme } from "@mui/material/styles";

// Define the available theme names
export type ThemeName = keyof typeof themes;
export type ColorMode = "light" | "dark" | "system";

// Theme context interface
interface ThemeContextType {
  currentTheme: ThemeName;
  setTheme: (themeName: ThemeName) => void;
  availableThemes: ThemeName[];
  theme: Theme;
}

// Create the context
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
const availableThemes = Object.keys(themes) as ThemeName[];

// Hook to use the theme context
export const useThemeContext = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useThemeContext must be used within a ThemeProvider");
  }
  return context;
};

// Theme provider component
interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: ThemeName;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  defaultTheme = "wiley",
}) => {
  const [currentTheme, setCurrentTheme] = useState<ThemeName>(() => {
    if (typeof window !== "undefined") {
      const urlTheme = parseAppearanceUrlParams(
        new URLSearchParams(window.location.search),
      ).theme;
      if (urlTheme) {
        return urlTheme;
      }

      const savedTheme = localStorage.getItem("app-theme") as ThemeName;
      if (savedTheme && themes[savedTheme]) {
        return savedTheme;
      }
    }
    return defaultTheme;
  });

  useEffect(() => {
    const urlTheme = parseAppearanceUrlParams(
      new URLSearchParams(window.location.search),
    ).theme;
    if (urlTheme === currentTheme) {
      localStorage.setItem("app-theme", currentTheme);
    }
  }, [currentTheme]);

  // Save theme to localStorage when it changes
  const setTheme = useCallback((themeName: ThemeName) => {
    setCurrentTheme(themeName);
    localStorage.setItem("app-theme", themeName);
  }, []);

  const theme = useMemo(() => getTheme(currentTheme), [currentTheme]);
  const contextValue: ThemeContextType = useMemo(
    () => ({
      currentTheme,
      setTheme,
      availableThemes,
      theme,
    }),
    [currentTheme, setTheme, theme],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      <MuiThemeProvider theme={theme} defaultMode="light">
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};
