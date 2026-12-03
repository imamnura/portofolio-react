import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MOTION_STORAGE_KEY, MotionProvider } from "../../../hooks/useMotionPreference";
import { useCoreEnv } from "../useCoreEnv";

/** Let the idle-time WebGL probe run (jsdom has no requestIdleCallback: setTimeout 0). */
const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 5)));
const withMotion = ({ children }: { children: ReactNode }) => (
  <MotionProvider>{children}</MotionProvider>
);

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
  window.localStorage.clear();
  window.matchMedia = originalMatchMedia;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("useCoreEnv", () => {
  it("is enabled on a capable desktop once the idle-time WebGL probe passed", async () => {
    installCapableDevice();
    const { result } = renderHook(() => useCoreEnv());
    // The probe never runs during render or the first commit (it used to block first paint).
    expect(result.current.enabled).toBe(false);
    expect(HTMLCanvasElement.prototype.getContext).not.toHaveBeenCalled();
    await settle();
    expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalled();
    expect(result.current.enabled).toBe(true);
  });

  it("probes WebGL only once per mount", async () => {
    installCapableDevice();
    const { rerender } = renderHook(() => useCoreEnv());
    await settle();
    const calls = vi.mocked(HTMLCanvasElement.prototype.getContext).mock.calls.length;
    rerender();
    await settle();
    expect(vi.mocked(HTMLCanvasElement.prototype.getContext).mock.calls.length).toBe(calls);
  });

  it("honours Motion 'on' over an OS reduce request when WebGL is available", async () => {
    installCapableDevice();
    reduced = true;
    window.localStorage.setItem(MOTION_STORAGE_KEY, "on");
    const { result } = renderHook(() => useCoreEnv(), { wrapper: withMotion });
    await settle();
    expect(result.current.enabled).toBe(true);
  });

  it("stays disabled with Motion 'on' when WebGL is unavailable", async () => {
    installCapableDevice();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    reduced = true;
    window.localStorage.setItem(MOTION_STORAGE_KEY, "on");
    const { result } = renderHook(() => useCoreEnv(), { wrapper: withMotion });
    await settle();
    expect(result.current.enabled).toBe(false);
  });

  it("is disabled by Motion 'off' on a capable desktop, without probing", async () => {
    installCapableDevice();
    window.localStorage.setItem(MOTION_STORAGE_KEY, "off");
    const { result } = renderHook(() => useCoreEnv(), { wrapper: withMotion });
    await settle();
    expect(result.current.enabled).toBe(false);
    expect(HTMLCanvasElement.prototype.getContext).not.toHaveBeenCalled();
  });

  it("is disabled when the user prefers reduced motion", async () => {
    installCapableDevice();
    reduced = true;
    const { result } = renderHook(() => useCoreEnv());
    await settle();
    expect(result.current.enabled).toBe(false);
  });

  it("is disabled without WebGLRenderingContext and never probes a canvas", async () => {
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext");
    vi.spyOn(window.navigator, "hardwareConcurrency", "get").mockReturnValue(8);
    expect("WebGLRenderingContext" in window).toBe(false);
    const { result } = renderHook(() => useCoreEnv());
    await settle();
    expect(result.current.enabled).toBe(false);
    expect(getContext).not.toHaveBeenCalled();
  });

  it("is disabled when a WebGL context cannot be created", async () => {
    installCapableDevice();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { result } = renderHook(() => useCoreEnv());
    await settle();
    expect(result.current.enabled).toBe(false);
  });

  it("is disabled on a low-end device (4 cores)", async () => {
    installCapableDevice();
    vi.spyOn(window.navigator, "hardwareConcurrency", "get").mockReturnValue(4);
    const { result } = renderHook(() => useCoreEnv());
    await settle();
    expect(result.current.enabled).toBe(false);
  });

  it("follows changes of the reduced-motion preference", async () => {
    installCapableDevice();
    const { result } = renderHook(() => useCoreEnv());
    await settle();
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

  it("removes its media-query listener on unmount", async () => {
    installCapableDevice();
    const { unmount } = renderHook(() => useCoreEnv());
    expect(listeners).toHaveLength(1);
    unmount();
    expect(removeEventListener).toHaveBeenCalled();
    expect(listeners).toHaveLength(0);
  });

  it("never probes WebGL when reduced motion already disables 3D", async () => {
    installCapableDevice();
    reduced = true;
    const { result } = renderHook(() => useCoreEnv());
    await settle();
    expect(result.current.enabled).toBe(false);
    expect(HTMLCanvasElement.prototype.getContext).not.toHaveBeenCalled();
  });

  it("does not throw when matchMedia is unavailable", async () => {
    installCapableDevice();
    window.matchMedia = (() => {
      throw new Error("no matchMedia");
    }) as unknown as typeof window.matchMedia;
    const { result } = renderHook(() => useCoreEnv());
    await settle();
    // detectEnv treats a throwing matchMedia as "no preference", so WebGL decides.
    expect(result.current.enabled).toBe(true);
  });
});
