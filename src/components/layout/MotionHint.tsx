import { Play, X } from "lucide-react";
import { useState } from "react";
import { useLang } from "../../hooks/useLang";
import { useMotionPreference } from "../../hooks/useMotionPreference";

export const MOTION_HINT_KEY = "af:motion-hint";

function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(MOTION_HINT_KEY) === "dismissed";
  } catch {
    return false;
  }
}

/**
 * One-time notice for visitors whose OS asks for reduced motion (e.g. Windows "Animation
 * effects" off) while Motion is on Auto: says why the page is still, and offers to turn Motion
 * on. Dismissal is remembered. Position fixed, so it never shifts the layout: under the navbar
 * from sm, at the bottom beside the WhatsApp button on phones (where it would cover the name).
 */
export function MotionHint() {
  const { t } = useLang();
  const { mode, osReduced, setMode } = useMotionPreference();
  const [dismissed, setDismissed] = useState(readDismissed);

  if (dismissed || mode !== "system" || !osReduced) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(MOTION_HINT_KEY, "dismissed");
    } catch {
      // Storage blocked: hidden for this page view only.
    }
  };

  return (
    <section
      aria-label={t.motion.hintRegion}
      data-motion-hint
      className="fixed right-[5.5rem] bottom-4 left-4 z-40 border-thick bg-surface text-ink shadow-hard sm:top-[4.75rem] sm:right-4 sm:bottom-auto sm:left-auto sm:max-w-sm"
    >
      <div className="flex items-start gap-3 p-4">
        <p role="status" className="m-0 flex-1 text-sm leading-relaxed">
          {t.motion.hint}
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t.motion.hintDismiss}
          className="focus-ring -mt-1 -mr-1 inline-flex h-9 w-9 shrink-0 items-center justify-center border-2 border-ink"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="border-t-2 border-ink px-4 py-3">
        <button
          type="button"
          onClick={() => setMode("on")}
          className="focus-ring inline-flex min-h-10 items-center gap-2 border-thick bg-accent px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-on-accent"
        >
          <Play size={14} aria-hidden="true" />
          {t.motion.hintOn}
        </button>
      </div>
    </section>
  );
}
