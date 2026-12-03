import { MotionConfig } from "framer-motion";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { useMediaQuery } from "./useMediaQuery";

/** "system" follows the OS (`prefers-reduced-motion`); "on" / "off" override it. */
export type MotionMode = "system" | "on" | "off";

export type MotionPreference = {
  mode: MotionMode;
  /** True when animations must not run: mode "off", or "system" with an OS that asks to reduce. */
  reduced: boolean;
  /** The raw OS preference, whatever the mode. */
  osReduced: boolean;
  setMode: (mode: MotionMode) => void;
};

export const MOTION_STORAGE_KEY = "af:motion";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const MODES: readonly MotionMode[] = ["system", "on", "off"];

export function resolveReduced(mode: MotionMode, osReduced: boolean): boolean {
  return mode === "off" || (mode === "system" && osReduced);
}

export function readMotionMode(): MotionMode {
  try {
    const stored = window.localStorage.getItem(MOTION_STORAGE_KEY);
    return MODES.includes(stored as MotionMode) ? (stored as MotionMode) : "system";
  } catch {
    return "system";
  }
}

function osPrefersReduced(): boolean {
  try {
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
  } catch {
    return false;
  }
}

/**
 * Synchronous read of the effective preference (stored mode + OS), for code that runs before
 * or outside React state, e.g. the `useState(shouldSkipBoot)` initialiser.
 */
export function isMotionReduced(): boolean {
  return resolveReduced(readMotionMode(), osPrefersReduced());
}

const FRAMER_REDUCED = { system: "user", on: "never", off: "always" } as const;

const MotionContext = createContext<MotionPreference | null>(null);

/**
 * The single source of truth for motion. Holds the user's mode (persisted in localStorage),
 * mirrors the effective state on `<html data-motion="on|off">` in the layout phase (so pure-CSS
 * animations keyed on it are right from the first paint), and configures framer-motion:
 * `reducedMotion` "user" for system, "never" for on, "always" for off.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<MotionMode>(readMotionMode);
  const osReduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const reduced = resolveReduced(mode, osReduced);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.motion = reduced ? "off" : "on";
  }, [reduced]);

  useLayoutEffect(
    () => () => {
      delete document.documentElement.dataset.motion;
    },
    [],
  );

  const setMode = useCallback((next: MotionMode) => {
    setModeState(next);
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, next);
    } catch {
      // Storage blocked: the choice lasts for this page view only.
    }
  }, []);

  const value = useMemo(
    () => ({ mode, reduced, osReduced, setMode }),
    [mode, reduced, osReduced, setMode],
  );

  return (
    <MotionContext.Provider value={value}>
      <MotionConfig reducedMotion={FRAMER_REDUCED[mode]}>{children}</MotionConfig>
    </MotionContext.Provider>
  );
}

const noop = () => {};

/**
 * Motion preference from the nearest MotionProvider. Without one (isolated component tests),
 * it follows the OS preference in "system" mode and `setMode` does nothing.
 */
export function useMotionPreference(): MotionPreference {
  const ctx = useContext(MotionContext);
  const osReduced = useMediaQuery(REDUCED_MOTION_QUERY);
  return ctx ?? { mode: "system", reduced: osReduced, osReduced, setMode: noop };
}
