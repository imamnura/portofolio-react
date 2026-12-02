import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";

type ThemeContextValue = { isDark: boolean; toggle: () => void };

const ThemeContext = createContext<ThemeContextValue | null>(null);

function prefersDark(): boolean {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
}

/**
 * Theme state on `<html>`: `.dark` or `.light`. Before JS runs, index.css paints the OS
 * preference via `@media (prefers-color-scheme: dark) { :root:not(.light) }`, so a dark-preferring
 * user never sees a light frame. The explicit class then takes over (set in the layout phase, so
 * also before the first React paint); `.light` is what lets a manual toggle beat a dark OS.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState<boolean>(prefersDark);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.classList.toggle("light", !isDark);
  }, [isDark]);

  const toggle = useCallback(() => setIsDark((d) => !d), []);
  const value = useMemo(() => ({ isDark, toggle }), [isDark, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider");
  return ctx;
}
