import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const destroy = vi.fn();
const ctor = vi.fn();
vi.mock("lenis", () => ({
  default: class {
    constructor(opts: unknown) {
      ctor(opts);
    }
    raf = vi.fn();
    destroy = destroy;
  },
}));

import { useLenis } from "../useLenis";

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 7);
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("useLenis", () => {
  it("is a no-op when disabled", () => {
    renderHook(() => useLenis(false));
    expect(ctor).not.toHaveBeenCalled();
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
  });

  it("creates and cleans up when enabled", () => {
    const { unmount } = renderHook(() => useLenis(true));
    expect(ctor).toHaveBeenCalledWith({ duration: 1.1, anchors: true });
    expect(window.requestAnimationFrame).toHaveBeenCalled();
    unmount();
    expect(destroy).toHaveBeenCalled();
    expect(window.cancelAnimationFrame).toHaveBeenCalledWith(7);
  });
});
