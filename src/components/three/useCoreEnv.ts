import { useEffect, useState } from "react";
import { useMotionPreference } from "../../hooks/useMotionPreference";
import { canRender3D, detectEnv, hasWebGL } from "../../utils/capabilities";

/** Run `cb` once the browser is idle; returns a cancel function. */
function whenIdle(cb: () => void): () => void {
  if (typeof requestIdleCallback === "function") {
    const id = requestIdleCallback(cb, { timeout: 1500 });
    return () => {
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(id);
    };
  }
  const id = window.setTimeout(cb, 0);
  return () => window.clearTimeout(id);
}

/** Every condition of the 3D gate except WebGL itself (cheap: media queries and navigator). */
function passesCheapGate(reducedMotion: boolean): boolean {
  if (typeof window === "undefined" || typeof window.WebGLRenderingContext === "undefined") {
    return false;
  }
  return canRender3D({ ...detectEnv({ skipProbe: true, reducedMotion }), webgl: true });
}

/**
 * `{ enabled }` is true only on devices that pass the 3D capability gate (WebGL, motion not
 * reduced, not a small touch screen, > 4 cores, > 4 GB when exposed). "Motion not reduced"
 * follows the MotionProvider, so Motion "on" enables the core even when the OS asks to reduce
 * (WebGL permitting) and "off" disables it everywhere; changes apply live.
 *
 * The WebGL probe creates a GL context, which can stall the main thread (and, with software GL,
 * was seen to cancel the lazy section chunks in flight). It therefore never runs during render:
 * it runs once, when the browser is idle after the first paint, and only if the cheap
 * conditions pass.
 */
export function useCoreEnv(): { enabled: boolean } {
  const { reduced } = useMotionPreference();
  const cheap = passesCheapGate(reduced);
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    if (!cheap || webgl !== null) return;
    return whenIdle(() => setWebgl(hasWebGL()));
  }, [cheap, webgl]);

  return { enabled: cheap && webgl === true };
}
