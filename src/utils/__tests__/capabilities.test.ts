import { afterEach, describe, expect, it, vi } from "vitest";
import { canRender3D, detectEnv, type Env } from "../capabilities";

const good: Env = { webgl: true, reducedMotion: false, coarsePointer: false, width: 1440 };

describe("canRender3D", () => {
  it.each<[string, Partial<Env>, boolean]>([
    ["all-good desktop", {}, true],
    ["no webgl", { webgl: false }, false],
    ["reduced motion", { reducedMotion: true }, false],
    ["coarse small viewport", { coarsePointer: true, width: 390 }, false],
    ["coarse wide viewport", { coarsePointer: true, width: 1024 }, true],
    ["4 cores", { cores: 4 }, false],
    ["4GB memory", { memory: 4 }, false],
    ["8 cores 8GB", { cores: 8, memory: 8 }, true],
  ])("%s", (_name, patch, expected) => {
    expect(canRender3D({ ...good, ...patch })).toBe(expected);
  });
});

describe("detectEnv", () => {
  afterEach(() => vi.restoreAllMocks());

  it("does not throw and reports no WebGL when context is unavailable", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const env = detectEnv();
    expect(env.webgl).toBe(false);
    expect(typeof env.width).toBe("number");
  });

  it("reports WebGL when a context is available and releases it", () => {
    const loseContext = vi.fn();
    const gl = { getExtension: vi.fn(() => ({ loseContext })) };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      gl as unknown as RenderingContext,
    );
    expect(detectEnv().webgl).toBe(true);
    expect(loseContext).toHaveBeenCalled();
  });

  it("skips the WebGL probe when a cheap condition already disables 3D (shortCircuit)", () => {
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext");
    const mm = vi
      .spyOn(window, "matchMedia")
      .mockImplementation(
        (q: string) => ({ matches: q.includes("reduced-motion"), media: q }) as MediaQueryList,
      );
    const env = detectEnv({ shortCircuit: true });
    expect(env.reducedMotion).toBe(true);
    expect(env.webgl).toBe(false);
    expect(canRender3D(env)).toBe(false);
    expect(getContext).not.toHaveBeenCalled();
    mm.mockRestore();
  });

  it("still probes WebGL under shortCircuit when the cheap conditions pass", () => {
    const getContext = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue({} as unknown as RenderingContext);
    vi.spyOn(window, "matchMedia").mockImplementation(
      (q: string) => ({ matches: false, media: q }) as MediaQueryList,
    );
    vi.spyOn(window.navigator, "hardwareConcurrency", "get").mockReturnValue(8);
    expect(detectEnv({ shortCircuit: true }).webgl).toBe(true);
    expect(getContext).toHaveBeenCalled();
  });

  it("tolerates a stub context without getExtension", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      {} as unknown as RenderingContext,
    );
    expect(detectEnv().webgl).toBe(true);
  });
});
