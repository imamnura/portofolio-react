import { useState } from "react";
import { getTechIcon } from "../../../utils/techIcons";

export function ToolCard({ name }: { name: string }) {
  const icon = getTechIcon(name);
  const [failed, setFailed] = useState(false);
  const showImage = icon !== null && !failed;

  return (
    <li className="group relative flex items-center gap-3 border-thick bg-surface p-3 transition-transform duration-200 hover:-translate-y-1 hover:shadow-hard focus-within:-translate-y-1 focus-within:shadow-hard motion-reduce:transition-none">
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
      <span className="min-w-0 flex-1 font-mono text-sm text-ink">{name}</span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100 group-focus-within:scale-x-100 motion-reduce:transition-none"
      />
    </li>
  );
}
