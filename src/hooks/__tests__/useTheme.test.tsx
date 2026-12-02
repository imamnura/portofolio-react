import { act, render, renderHook } from "@testing-library/react";
import { type ReactNode, useLayoutEffect } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { mockMatchMedia } from "../../test/mockMedia";
import { ThemeProvider, useTheme } from "../useTheme";

const wrapper = ({ children }: { children: ReactNode }) => (
  <ThemeProvider>{children}</ThemeProvider>
);

const html = document.documentElement;

let seenInLayout: boolean | null = null;
/**
 * A parent's layout effect runs after its children's layout effects but before any passive
 * effect, i.e. before the browser paints the first frame.
 */
function LayoutProbe({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    seenInLayout = html.classList.contains("dark");
  }, []);
  return children;
}

afterEach(() => {
  html.classList.remove("dark", "light");
});

describe("useTheme", () => {
  it("toggles dark class on html", () => {
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current.isDark).toBe(false);
    expect(html.classList.contains("dark")).toBe(false);
    act(() => result.current.toggle());
    expect(result.current.isDark).toBe(true);
    expect(html.classList.contains("dark")).toBe(true);
    act(() => result.current.toggle());
    expect(html.classList.contains("dark")).toBe(false);
  });

  it("starts dark for a dark-preferring user and marks the choice explicitly", () => {
    const restore = mockMatchMedia(["prefers-color-scheme: dark"]);
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current.isDark).toBe(true);
    expect(html.classList.contains("dark")).toBe(true);
    expect(html.classList.contains("light")).toBe(false);
    restore();
  });

  it("sets .light when toggled to light under a dark OS, so the CSS media default cannot win", () => {
    const restore = mockMatchMedia(["prefers-color-scheme: dark"]);
    const { result } = renderHook(() => useTheme(), { wrapper });
    act(() => result.current.toggle());
    expect(result.current.isDark).toBe(false);
    expect(html.classList.contains("light")).toBe(true);
    expect(html.classList.contains("dark")).toBe(false);
    act(() => result.current.toggle());
    expect(html.classList.contains("light")).toBe(false);
    expect(html.classList.contains("dark")).toBe(true);
    restore();
  });

  it("applies the theme class before the first paint (layout phase, not a passive effect)", () => {
    const restore = mockMatchMedia(["prefers-color-scheme: dark"]);
    seenInLayout = null;
    render(
      <LayoutProbe>
        <ThemeProvider>
          <span />
        </ThemeProvider>
      </LayoutProbe>,
    );
    expect(seenInLayout).toBe(true);
    restore();
  });

  it("throws outside provider", () => {
    expect(() => renderHook(() => useTheme())).toThrow(/ThemeProvider/);
  });
});
