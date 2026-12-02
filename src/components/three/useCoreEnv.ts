import { useEffect, useState } from "react";
import { canRender3D, detectEnv } from "../../utils/capabilities";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * Whether the live WebGL core may run. Skips the canvas probe entirely when the browser has
 * no WebGL at all (and in jsdom), then defers to `canRender3D(detectEnv({ shortCircuit: true }))`,
 * which only probes WebGL once the cheap conditions pass.
 */
function evaluate(): boolean {
  if (typeof window === "undefined" || typeof window.WebGLRenderingContext === "undefined") {
    return false;
  }
  return canRender3D(detectEnv({ shortCircuit: true }));
}

/**
 * `{ enabled }` is true only on devices that pass the 3D capability gate (WebGL, no reduced
 * motion, not a small touch screen, > 4 cores, > 4 GB when exposed). Re-evaluated whenever the
 * reduced-motion preference changes, so switching it on mid-session unmounts the scene.
 */
export function useCoreEnv(): { enabled: boolean } {
  const [enabled, setEnabled] = useState(evaluate);

  useEffect(() => {
    let mql: MediaQueryList;
    try {
      mql = window.matchMedia(REDUCED_MOTION);
    } catch {
      return;
    }
    const onChange = () => setEnabled(evaluate());
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return { enabled };
}
