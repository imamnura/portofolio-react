import { act, render, renderHook, screen } from "@testing-library/react";
import { useReducedMotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockMatchMedia } from "../../test/mockMedia";
import {
  isMotionReduced,
  MOTION_STORAGE_KEY,
  MotionProvider,
  readMotionMode,
  resolveReduced,
  useMotionPreference,
} from "../useMotionPreference";
import { usePrefersReducedMotion } from "../usePrefersReducedMotion";

const wrapper = ({ children }: { children: ReactNode }) => (
  <MotionProvider>{children}</MotionProvider>
);
const html = document.documentElement;
let restore: (() => void) | undefined;

/** framer resolves "user" against the OS, "never" / "always" are absolute. */
function Probe() {
  const framerReduced = useReducedMotionConfig();
  return <span data-testid="probe">{String(framerReduced)}</span>;
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  restore?.();
  restore = undefined;
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe("resolveReduced", () => {
  it.each([
    ["system", false, false],
    ["system", true, true],
    ["on", true, false],
    ["on", false, false],
    ["off", false, true],
    ["off", true, true],
  ] as const)("mode %s with OS reduce=%s -> reduced=%s", (mode, os, expected) => {
    expect(resolveReduced(mode, os)).toBe(expected);
  });
});

describe("readMotionMode / isMotionReduced", () => {
  it("defaults to system and ignores unknown stored values", () => {
    expect(readMotionMode()).toBe("system");
    window.localStorage.setItem(MOTION_STORAGE_KEY, "sideways");
    expect(readMotionMode()).toBe("system");
  });

  it("reads a stored mode", () => {
    window.localStorage.setItem(MOTION_STORAGE_KEY, "off");
    expect(readMotionMode()).toBe("off");
  });

  it("falls back to system when storage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(readMotionMode()).toBe("system");
  });

  it("combines the stored mode with the OS preference synchronously", () => {
    expect(isMotionReduced()).toBe(false);
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    expect(isMotionReduced()).toBe(true);
    window.localStorage.setItem(MOTION_STORAGE_KEY, "on");
    expect(isMotionReduced()).toBe(false);
  });
});

describe("MotionProvider", () => {
  it("defaults to system, following an OS without a preference", () => {
    const { result } = renderHook(() => useMotionPreference(), { wrapper });
    expect(result.current.mode).toBe("system");
    expect(result.current.reduced).toBe(false);
    expect(result.current.osReduced).toBe(false);
    expect(html.dataset.motion).toBe("on");
  });

  it("defaults to system, following an OS that requests reduced motion", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    const { result } = renderHook(() => useMotionPreference(), { wrapper });
    expect(result.current.reduced).toBe(true);
    expect(html.dataset.motion).toBe("off");
  });

  it("turns motion on over an OS that requests reduce, and persists it", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    const { result } = renderHook(() => useMotionPreference(), { wrapper });
    act(() => result.current.setMode("on"));
    expect(result.current.mode).toBe("on");
    expect(result.current.reduced).toBe(false);
    expect(html.dataset.motion).toBe("on");
    expect(window.localStorage.getItem(MOTION_STORAGE_KEY)).toBe("on");
  });

  it("turns motion off over an OS that allows it, and persists it", () => {
    const { result } = renderHook(() => useMotionPreference(), { wrapper });
    act(() => result.current.setMode("off"));
    expect(result.current.reduced).toBe(true);
    expect(html.dataset.motion).toBe("off");
    expect(window.localStorage.getItem(MOTION_STORAGE_KEY)).toBe("off");
  });

  it("restores the persisted mode on the next mount", () => {
    window.localStorage.setItem(MOTION_STORAGE_KEY, "off");
    const { result } = renderHook(() => useMotionPreference(), { wrapper });
    expect(result.current.mode).toBe("off");
    expect(result.current.reduced).toBe(true);
  });

  it("keeps working when storage writes throw", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    const { result } = renderHook(() => useMotionPreference(), { wrapper });
    act(() => result.current.setMode("off"));
    expect(result.current.reduced).toBe(true);
  });

  it("is the single source for usePrefersReducedMotion", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    const { result } = renderHook(
      () => ({ pref: useMotionPreference(), reduced: usePrefersReducedMotion() }),
      { wrapper },
    );
    expect(result.current.reduced).toBe(true);
    act(() => result.current.pref.setMode("on"));
    expect(result.current.reduced).toBe(false);
  });

  it.each([
    ["system", "user"],
    ["on", "never"],
    ["off", "always"],
  ] as const)("mode %s configures framer-motion reducedMotion=%s", (mode, expected) => {
    window.localStorage.setItem(MOTION_STORAGE_KEY, mode);
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    render(
      <MotionProvider>
        <Probe />
      </MotionProvider>,
    );
    const shown = screen.getByTestId("probe").textContent;
    expect(shown).toBe(expected === "never" ? "false" : "true");
  });

  it("removes the data-motion attribute when unmounted", () => {
    const { unmount } = renderHook(() => useMotionPreference(), { wrapper });
    expect(html.dataset.motion).toBe("on");
    unmount();
    expect(html.dataset.motion).toBeUndefined();
  });
});

describe("useMotionPreference without a provider", () => {
  it("follows the OS and cannot change the mode", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    const { result } = renderHook(() => useMotionPreference());
    expect(result.current.mode).toBe("system");
    expect(result.current.reduced).toBe(true);
    act(() => result.current.setMode("on"));
    expect(result.current.mode).toBe("system");
  });
});
