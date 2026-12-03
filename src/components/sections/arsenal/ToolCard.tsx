import { motion } from "framer-motion";
import { useState } from "react";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import { popIn } from "../../../motion/variants";
import { getTechIcon } from "../../../utils/techIcons";

/** A flat tool chip: small icon + name. */
export function ToolCard({ name }: { name: string }) {
  const icon = getTechIcon(name);
  const [failed, setFailed] = useState(false);
  const showImage = icon !== null && !failed;
  const reduced = usePrefersReducedMotion();
  // The pop-in (driven by the list's stagger) lives on the <li>; the hover lift on the inner chip,
  // so framer's inline transform never overrides the CSS hover transform.
  const Item = reduced ? "li" : motion.li;
  const itemProps = reduced ? {} : { variants: popIn.item, "data-pop": "" };

  return (
    <Item className="list-none" {...itemProps}>
      <span className="inline-flex items-center gap-2 border-2 border-ink bg-surface px-3 py-1.5 font-mono text-sm text-ink transition-transform duration-200 hover:-translate-y-0.5 hover:bg-accent hover:text-on-accent motion-off:transition-none">
        {showImage ? (
          <img
            src={icon}
            alt=""
            width={20}
            height={20}
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-5 w-5 object-contain"
          />
        ) : (
          <span aria-hidden="true" className="font-bold uppercase">
            {name.charAt(0)}
          </span>
        )}
        <span>{name}</span>
      </span>
    </Item>
  );
}
