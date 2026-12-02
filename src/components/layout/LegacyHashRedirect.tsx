import { useEffect } from "react";
import { resolveLegacyHash } from "../../constants/sections";

/** Maps old `#/page` hashes onto the single-page section anchors. Renders nothing. */
export function LegacyHashRedirect() {
  useEffect(() => {
    const redirect = () => {
      const id = resolveLegacyHash(window.location.hash);
      if (!id) return;
      window.history.replaceState(null, "", `#${id}`);
      document.getElementById(id)?.scrollIntoView();
    };
    redirect();
    window.addEventListener("hashchange", redirect);
    return () => window.removeEventListener("hashchange", redirect);
  }, []);
  return null;
}
