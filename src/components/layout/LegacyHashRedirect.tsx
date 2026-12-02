import { useEffect } from "react";
import { resolveLegacyHash, SECTION_ORDER, type SectionId } from "../../constants/sections";

/** Give up waiting for a lazily loaded target after this long. */
const WAIT_LIMIT_MS = 10_000;

const isSectionId = (value: string): value is SectionId =>
  (SECTION_ORDER as readonly string[]).includes(value);

/**
 * Maps old `#/page` hashes onto the single-page section anchors and scrolls there. Also scrolls
 * to a plain `#section` hash on first load. Sections below the hero are lazy-loaded, so when the
 * target is not in the DOM yet it waits for it (MutationObserver) and scrolls once it appears.
 * Plain in-page hash changes are left to the browser / Lenis. Renders nothing.
 */
export function LegacyHashRedirect() {
  useEffect(() => {
    let stopWaiting: (() => void) | null = null;

    const scrollWhenReady = (id: SectionId) => {
      stopWaiting?.();
      stopWaiting = null;
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView();
        return;
      }
      if (typeof MutationObserver === "undefined") return;
      const observer = new MutationObserver(() => {
        const target = document.getElementById(id);
        if (!target) return;
        stop();
        target.scrollIntoView();
      });
      const timeout = window.setTimeout(() => stop(), WAIT_LIMIT_MS);
      const stop = () => {
        observer.disconnect();
        window.clearTimeout(timeout);
        stopWaiting = null;
      };
      stopWaiting = stop;
      observer.observe(document.body, { childList: true, subtree: true });
    };

    const redirectLegacy = (): boolean => {
      const id = resolveLegacyHash(window.location.hash);
      if (!id) return false;
      window.history.replaceState(null, "", `#${id}`);
      scrollWhenReady(id);
      return true;
    };

    if (!redirectLegacy()) {
      const initial = window.location.hash.slice(1);
      if (isSectionId(initial)) scrollWhenReady(initial);
    }

    const onHashChange = () => {
      redirectLegacy();
    };
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      stopWaiting?.();
    };
  }, []);
  return null;
}
