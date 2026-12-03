import { useMotionPreference } from "./useMotionPreference";

/**
 * True when animations must not run. Reads the MotionProvider (user mode + OS preference), so
 * every consumer follows the navbar Motion control; without a provider it follows the OS.
 */
export function usePrefersReducedMotion(): boolean {
  return useMotionPreference().reduced;
}
