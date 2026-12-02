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

  it("tolerates a stub context without getExtension", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      {} as unknown as RenderingContext,
    );
    expect(detectEnv().webgl).toBe(true);
  });
});
