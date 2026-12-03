import { Monitor, Pause, Play } from "lucide-react";
import { useState } from "react";
import { useLang } from "../../hooks/useLang";
import { type MotionMode, useMotionPreference } from "../../hooks/useMotionPreference";

const NEXT: Record<MotionMode, MotionMode> = { system: "on", on: "off", off: "system" };
const ICON = { system: Monitor, on: Play, off: Pause } as const;

type MotionToggleProps = { className?: string };

/**
 * Navbar control for the site-wide Motion mode, cycling Auto (follow the OS) -> On -> Off.
 * The accessible name starts with the visible text ("Motion: Auto") and spells out what the mode
 * means; each change is announced through a polite status region.
 */
export function MotionToggle({ className = "" }: MotionToggleProps) {
  const { t } = useLang();
  const { mode, setMode } = useMotionPreference();
  const [announcement, setAnnouncement] = useState("");
  const m = t.motion;
  const Icon = ICON[mode];

  const cycle = () => {
    const next = NEXT[mode];
    setMode(next);
    setAnnouncement(`${m.label}: ${m.modes[next]}`);
  };

  return (
    <>
      <button
        type="button"
        data-motion-mode={mode}
        aria-label={`${m.label}: ${m.modes[mode]} — ${m.describe[mode]}, ${m.change}`}
        onClick={cycle}
        className={className}
      >
        <Icon size={15} aria-hidden="true" className="shrink-0" />
        {/* Full "Motion:" label on wide screens; at md only the icon fits next to the links. */}
        <span className="hidden xl:inline">{`${m.label}: `}</span>
        <span className="md:hidden lg:inline">{m.modes[mode]}</span>
      </button>
      <span role="status" data-testid="motion-announcer" className="sr-only">
        {announcement}
      </span>
    </>
  );
}
