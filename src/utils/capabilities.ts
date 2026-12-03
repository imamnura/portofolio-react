export type Env = {
  webgl: boolean;
  reducedMotion: boolean;
  coarsePointer: boolean;
  width: number;
  cores?: number;
  memory?: number;
};

export function canRender3D(env: Env): boolean {
  if (!env.webgl || env.reducedMotion) return false;
  if (env.coarsePointer && env.width < 768) return false;
  if (env.cores !== undefined && env.cores <= 4) return false;
  if (env.memory !== undefined && env.memory <= 4) return false;
  return true;
}

/** Creates (and releases) a throwaway WebGL context. Expensive: never call it during render. */
export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") ||
      canvas.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    try {
      gl.getExtension?.("WEBGL_lose_context")?.loseContext();
    } catch {
      // probe release is best-effort
    }
    return true;
  } catch {
    return false;
  }
}

function matches(query: string): boolean {
  try {
    return window.matchMedia(query).matches;
  } catch {
    return false;
  }
}

export type DetectOptions = {
  /**
   * Evaluate the cheap conditions (reduced motion, coarse pointer + narrow viewport, cores,
   * memory) first and skip the WebGL probe when they already disable 3D. `webgl` is then
   * reported as false without a canvas ever being created.
   */
  shortCircuit?: boolean;
  /** Skip the WebGL probe entirely (`webgl` reported as false); the caller probes later. */
  skipProbe?: boolean;
  /** Effective reduced-motion state (user Motion mode + OS), overriding the raw media query. */
  reducedMotion?: boolean;
};

export function detectEnv({
  shortCircuit = false,
  skipProbe = false,
  reducedMotion,
}: DetectOptions = {}): Env {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return { webgl: false, reducedMotion: false, coarsePointer: false, width: 0 };
  }
  const nav = navigator as Navigator & { deviceMemory?: number };
  const env: Env = {
    webgl: false,
    reducedMotion: reducedMotion ?? matches("(prefers-reduced-motion: reduce)"),
    coarsePointer: matches("(pointer: coarse)"),
    width: window.innerWidth,
    cores: nav.hardwareConcurrency || undefined,
    memory: nav.deviceMemory,
  };
  // The probe is the expensive part: only run it when nothing cheaper rules 3D out.
  if (skipProbe || (shortCircuit && !canRender3D({ ...env, webgl: true }))) return env;
  env.webgl = hasWebGL();
  return env;
}
