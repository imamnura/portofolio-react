import { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "../../../hooks/useLang";
import { isMotionReduced } from "../../../hooks/useMotionPreference";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";

export const BOOT_STORAGE_KEY = "af:booted";

/** First line appears after FIRST_LINE_MS, then one line every LINE_STEP_MS; the sequence ends at BOOT_TOTAL_MS. */
const FIRST_LINE_MS = 120;
const LINE_STEP_MS = 300;
const BOOT_TOTAL_MS = 1450;
const EXIT_MS = 450;

function readBooted(): boolean {
  try {
    return window.sessionStorage.getItem(BOOT_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * True when the boot overlay will not play: the session already booted, or motion is reduced
 * (Motion "off", or "system" with an OS reduce request; Motion "on" plays it regardless of the
 * OS). BootSequence uses it for its own bypass; parents use it to initialise the hero's `ready`
 * flag so content is never left waiting on an overlay that will not run:
 * `const [booted, setBooted] = useState(shouldSkipBoot);`
 */
export function shouldSkipBoot(): boolean {
  return isMotionReduced() || readBooted();
}

/** Blur the focused element if it lives inside `root`, so focus falls back to the document. */
function releaseFocus(root: HTMLElement | null) {
  const active = document.activeElement;
  if (root && active instanceof HTMLElement && root.contains(active)) active.blur();
}

function markBooted() {
  try {
    window.sessionStorage.setItem(BOOT_STORAGE_KEY, "1");
  } catch {
    // Storage blocked (private mode, sandbox): the boot simply replays next time.
  }
}

type BootSequenceProps = { onDone: () => void };
type Phase = "run" | "exit" | "gone";

/**
 * Fixed overlay that plays a short system-initialisation log once per session.
 * It never gates content: the page underneath is fully rendered, the log is aria-hidden,
 * and only the Skip button is exposed. Focus moves to Skip on mount so keyboard users do
 * not tab into the covered page; on exit the overlay turns inert and releases focus. Renders null (and reports done) when the session
 * already booted or the user prefers reduced motion.
 */
export function BootSequence({ onDone }: BootSequenceProps) {
  const { t } = useLang();
  const reduced = usePrefersReducedMotion();
  const [bypass] = useState(shouldSkipBoot);
  const [phase, setPhase] = useState<Phase>(bypass ? "gone" : "run");
  const [shown, setShown] = useState(0);
  const doneRef = useRef(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  });

  const reportDone = useCallback(() => {
    if (doneRef.current) return false;
    doneRef.current = true;
    onDoneRef.current();
    return true;
  }, []);

  const leave = useCallback(() => {
    if (doneRef.current) return;
    markBooted();
    releaseFocus(overlayRef.current);
    reportDone();
    setPhase("exit");
  }, [reportDone]);

  const lineCount = t.boot.lines.length;
  const running = phase === "run";

  // Bypass: report done immediately, render nothing.
  useEffect(() => {
    if (bypass) reportDone();
  }, [bypass, reportDone]);

  // Keep keyboard and screen-reader users on the overlay while it covers the page.
  useEffect(() => {
    if (running) skipRef.current?.focus();
  }, [running]);

  // Progressive reveal + automatic finish.
  useEffect(() => {
    if (!running) return;
    const ids: number[] = [];
    for (let i = 0; i < lineCount; i++) {
      ids.push(window.setTimeout(() => setShown(i + 1), FIRST_LINE_MS + i * LINE_STEP_MS));
    }
    ids.push(window.setTimeout(leave, BOOT_TOTAL_MS));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") leave();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      for (const id of ids) window.clearTimeout(id);
      window.removeEventListener("keydown", onKey);
    };
  }, [running, lineCount, leave]);

  // Fade out, then unmount.
  useEffect(() => {
    if (phase !== "exit") return;
    const id = window.setTimeout(() => setPhase("gone"), EXIT_MS);
    return () => window.clearTimeout(id);
  }, [phase]);

  // Motion reduced mid-boot (OS setting or the navbar Motion control): drop the overlay at once.
  useEffect(() => {
    if (reduced && running) {
      markBooted();
      releaseFocus(overlayRef.current);
      reportDone();
      setPhase("gone");
    }
  }, [reduced, running, reportDone]);

  if (phase === "gone") return null;

  const exiting = phase === "exit";
  const progress = exiting ? 1 : shown / lineCount;

  return (
    <div
      ref={overlayRef}
      data-boot-overlay
      inert={exiting}
      className={`fixed inset-0 z-[100] flex flex-col bg-ink text-surface transition-opacity duration-[450ms] ease-out dark:bg-surface dark:text-ink ${
        exiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-noise opacity-10"
      />

      <div
        aria-hidden="true"
        className="relative flex items-center justify-between gap-4 border-b border-current/20 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.25em] sm:px-8"
      >
        <span>{"AF//BOOT"}</span>
        <span className="hidden sm:inline">SEQ 01-{String(lineCount).padStart(2, "0")}</span>
        <span>
          {String(shown).padStart(2, "0")}/{String(lineCount).padStart(2, "0")}
        </span>
      </div>

      <div
        aria-hidden="true"
        className={`relative flex flex-1 flex-col justify-center px-4 transition-transform duration-[450ms] ease-out sm:px-8 lg:px-24 ${
          exiting ? "-translate-y-6" : "translate-y-0"
        }`}
      >
        <p className="mb-6 font-display text-[clamp(2.5rem,9vw,7rem)] font-extrabold uppercase leading-[0.85] tracking-tight">
          Mission
          <br />
          Control<span className="text-accent">.</span>
        </p>
        <ol className="space-y-2 font-mono text-sm sm:text-base">
          {t.boot.lines.map((line, i) => {
            const on = i < shown;
            const last = i === lineCount - 1;
            return (
              <li
                key={line}
                data-boot-line
                data-shown={on ? "true" : "false"}
                className={`transition-[opacity,transform] duration-300 ease-out ${
                  on ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0"
                } ${last ? "text-signal" : ""}`}
              >
                {line}
              </li>
            );
          })}
        </ol>
      </div>

      <div className="relative flex items-center justify-between gap-4 px-4 pb-6 sm:px-8">
        <span aria-hidden="true" className="font-mono text-[11px] uppercase tracking-[0.25em]">
          ESC
        </span>
        <button
          ref={skipRef}
          type="button"
          onClick={leave}
          className="focus-ring border-2 border-current px-5 py-2.5 font-mono text-xs uppercase tracking-[0.2em] transition-transform active:translate-x-0.5 active:translate-y-0.5"
        >
          {t.hero2.skipBoot}
        </button>
      </div>

      <div aria-hidden="true" className="relative h-1.5 w-full bg-current/15">
        <div
          className="h-full w-full origin-left bg-accent transition-transform duration-300 ease-out"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  );
}
