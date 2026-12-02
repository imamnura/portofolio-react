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

function hasWebGL(): boolean {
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

export function detectEnv(): Env {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return { webgl: false, reducedMotion: false, coarsePointer: false, width: 0 };
  }
  const nav = navigator as Navigator & { deviceMemory?: number };
  return {
    webgl: hasWebGL(),
    reducedMotion: matches("(prefers-reduced-motion: reduce)"),
    coarsePointer: matches("(pointer: coarse)"),
    width: window.innerWidth,
    cores: nav.hardwareConcurrency || undefined,
    memory: nav.deviceMemory,
  };
}
