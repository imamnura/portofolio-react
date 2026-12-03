import { motion } from "framer-motion";
import { useState } from "react";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import { popIn } from "../../../motion/variants";
import { getTechIcon } from "../../../utils/techIcons";

export function ToolCard({ name }: { name: string }) {
  const icon = getTechIcon(name);
  const [failed, setFailed] = useState(false);
  const showImage = icon !== null && !failed;
  const reduced = usePrefersReducedMotion();
  // The pop-in (driven by the list's stagger) lives on the <li>; the hover lift on the inner card,
  // so framer's inline transform never overrides the CSS hover transform.
  const Item = reduced ? "li" : motion.li;
  const itemProps = reduced ? {} : { variants: popIn.item, "data-pop": "" };

  return (
    <Item className="list-none" {...itemProps}>
      <div className="group relative flex h-full items-center gap-3 border-thick bg-surface p-3 transition-transform duration-200 hover:-translate-y-1 hover:shadow-hard motion-off:transition-none">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center border-thick bg-surface-2">
          {showImage ? (
            <img
              src={icon}
              alt=""
              width={24}
              height={24}
              loading="lazy"
              onError={() => setFailed(true)}
              className="h-6 w-6 object-contain"
            />
          ) : (
            <span aria-hidden="true" className="font-mono text-sm font-bold uppercase text-ink">
              {name.charAt(0)}
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1 font-mono text-sm text-ink [overflow-wrap:anywhere]">
          {name}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100 motion-off:transition-none"
        />
      </div>
    </Item>
  );
}
