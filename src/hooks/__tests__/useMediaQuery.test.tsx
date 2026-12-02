import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMediaQuery } from "../useMediaQuery";

const original = window.matchMedia;
let listeners: Array<() => void> = [];
let matches = false;
const removeEventListener = vi.fn((_e: string, cb: () => void) => {
  listeners = listeners.filter((l) => l !== cb);
});

beforeEach(() => {
  listeners = [];
  matches = true;
  removeEventListener.mockClear();
  window.matchMedia = ((query: string) => ({
    get matches() {
      return matches;
    },
    media: query,
    addEventListener: (_e: string, cb: () => void) => listeners.push(cb),
    removeEventListener,
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  window.matchMedia = original;
});

describe("useMediaQuery", () => {
  it("reflects the initial match", () => {
    const { result } = renderHook(() => useMediaQuery("(min-width: 768px)"));
    expect(result.current).toBe(true);
  });

  it("updates on change events", () => {
    const { result } = renderHook(() => useMediaQuery("(min-width: 768px)"));
    matches = false;
    act(() => {
      for (const l of listeners) l();
    });
    expect(result.current).toBe(false);
  });

  it("removes the listener on unmount", () => {
    const { unmount } = renderHook(() => useMediaQuery("(min-width: 768px)"));
    expect(listeners).toHaveLength(1);
    unmount();
    expect(removeEventListener).toHaveBeenCalled();
    expect(listeners).toHaveLength(0);
  });
});
