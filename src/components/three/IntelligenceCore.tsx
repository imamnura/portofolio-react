import { Component, lazy, type ReactNode, Suspense, useCallback, useEffect, useState } from "react";
import { CoreFallback } from "./CoreFallback";
import { useCoreEnv } from "./useCoreEnv";

// The only path to three / @react-three/fiber: a dynamic import, so they live in an async
// chunk that is requested only when the device passes the 3D gate.
const CoreScene = lazy(() => import("./CoreScene"));

/** Run `cb` once the browser is idle after first paint; returns a cancel function. */
function afterFirstPaint(cb: () => void): () => void {
  if (typeof requestIdleCallback === "function") {
    const id = requestIdleCallback(cb, { timeout: 1500 });
    return () => {
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(id);
    };
  }
  const id = window.setTimeout(cb, 0);
  return () => window.clearTimeout(id);
}

type BoundaryProps = { onError: () => void; children: ReactNode };

/** Catches a failed chunk load or renderer creation and hands control back to the fallback. */
class SceneBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type IntelligenceCoreProps = { className?: string };

/**
 * Hero core visual. Always renders the static `CoreFallback` (the accessible image); on capable
 * devices (`useCoreEnv`) it lazy-loads the WebGL scene after first paint and cross-fades it in
 * over the fallback once the first frame is drawn. Context loss, a render error or a failed
 * chunk load returns to the fallback for the rest of the session; reduced motion switched on
 * mid-session unmounts the scene.
 */
export function IntelligenceCore({ className = "" }: IntelligenceCoreProps) {
  const { enabled } = useCoreEnv();
  const [idle, setIdle] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!enabled || failed || idle) return;
    return afterFirstPaint(() => setIdle(true));
  }, [enabled, failed, idle]);

  const showScene = enabled && idle && !failed;
  // A remounted scene must report its first frame again before the fallback hides.
  if (!showScene && ready) setReady(false);

  const fail = useCallback(() => setFailed(true), []);
  const markReady = useCallback(() => setReady(true), []);

  const live = showScene && ready;
  const state = !showScene ? "fallback" : live ? "live" : "loading";

  return (
    <div
      data-intelligence-core
      data-state={state}
      className={`relative h-full w-full ${className}`}
    >
      <CoreFallback
        className={`absolute inset-0 transition-opacity duration-700 ${live ? "opacity-0" : "opacity-100"}`}
      />
      {showScene ? (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${live ? "opacity-100" : "opacity-0"}`}
        >
          <SceneBoundary onError={fail}>
            {/* The static fallback underneath already covers loading, so no second image. */}
            <Suspense fallback={null}>
              <CoreScene onFail={fail} onReady={markReady} />
            </Suspense>
          </SceneBoundary>
        </div>
      ) : null}
    </div>
  );
}
