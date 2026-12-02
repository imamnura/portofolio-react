import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCoreEnv } from "../useCoreEnv";

const REDUCED = "(prefers-reduced-motion: reduce)";
const originalMatchMedia = window.matchMedia;

let reduced = false;
let listeners: Array<() => void> = [];
const removeEventListener = vi.fn((_e: string, cb: () => void) => {
  listeners = listeners.filter((l) => l !== cb);
});

function installMatchMedia() {
  window.matchMedia = ((query: string) => ({
    get matches() {
      return query === REDUCED ? reduced : false;
    },
    media: query,
    addEventListener: (_e: string, cb: () => void) => {
      if (query === REDUCED) listeners.push(cb);
    },
    removeEventListener,
  })) as unknown as typeof window.matchMedia;
}

/** A capable desktop: WebGL present, 8 cores, no deviceMemory exposed. */
function installCapableDevice() {
  vi.stubGlobal("WebGLRenderingContext", class {});
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    {} as unknown as RenderingContext,
  );
  vi.spyOn(window.navigator, "hardwareConcurrency", "get").mockReturnValue(8);
}

beforeEach(() => {
  reduced = false;
  listeners = [];
  removeEventListener.mockClear();
  installMatchMedia();
});

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("useCoreEnv", () => {
  it("is enabled on a capable desktop", () => {
    installCapableDevice();
    const { result } = renderHook(() => useCoreEnv());
    expect(result.current.enabled).toBe(true);
  });

  it("is disabled when the user prefers reduced motion", () => {
    installCapableDevice();
    reduced = true;
    const { result } = renderHook(() => useCoreEnv());
    expect(result.current.enabled).toBe(false);
  });

  it("is disabled without WebGLRenderingContext and never probes a canvas", () => {
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext");
    vi.spyOn(window.navigator, "hardwareConcurrency", "get").mockReturnValue(8);
    expect("WebGLRenderingContext" in window).toBe(false);
    const { result } = renderHook(() => useCoreEnv());
    expect(result.current.enabled).toBe(false);
    expect(getContext).not.toHaveBeenCalled();
  });

  it("is disabled when a WebGL context cannot be created", () => {
    installCapableDevice();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { result } = renderHook(() => useCoreEnv());
    expect(result.current.enabled).toBe(false);
  });

  it("is disabled on a low-end device (4 cores)", () => {
    installCapableDevice();
    vi.spyOn(window.navigator, "hardwareConcurrency", "get").mockReturnValue(4);
    const { result } = renderHook(() => useCoreEnv());
    expect(result.current.enabled).toBe(false);
  });

  it("follows changes of the reduced-motion preference", () => {
    installCapableDevice();
    const { result } = renderHook(() => useCoreEnv());
    expect(result.current.enabled).toBe(true);

    reduced = true;
    act(() => {
      for (const l of listeners) l();
    });
    expect(result.current.enabled).toBe(false);

    reduced = false;
    act(() => {
      for (const l of listeners) l();
    });
    expect(result.current.enabled).toBe(true);
  });

  it("removes its media-query listener on unmount", () => {
    installCapableDevice();
    const { unmount } = renderHook(() => useCoreEnv());
    expect(listeners).toHaveLength(1);
    unmount();
    expect(removeEventListener).toHaveBeenCalled();
    expect(listeners).toHaveLength(0);
  });

  it("never probes WebGL when reduced motion already disables 3D", () => {
    installCapableDevice();
    reduced = true;
    const { result } = renderHook(() => useCoreEnv());
    expect(result.current.enabled).toBe(false);
    expect(HTMLCanvasElement.prototype.getContext).not.toHaveBeenCalled();
  });

  it("does not throw when matchMedia is unavailable", () => {
    installCapableDevice();
    window.matchMedia = (() => {
      throw new Error("no matchMedia");
    }) as unknown as typeof window.matchMedia;
    const { result } = renderHook(() => useCoreEnv());
    // detectEnv treats a throwing matchMedia as "no preference", so WebGL decides.
    expect(result.current.enabled).toBe(true);
  });
});
