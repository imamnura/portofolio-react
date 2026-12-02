import { motion } from "framer-motion";
import { X } from "lucide-react";
import { type MouseEvent, type ReactNode, type RefObject, useRef } from "react";
import { useDialog } from "../../hooks/useDialog";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { EASE_OUT } from "../../motion/easing";

type DialogFrameProps = {
  /** id of the visible heading that names the dialog */
  labelledBy: string;
  onClose: () => void;
  /** When false, Escape and backdrop clicks are ignored. Defaults to true. */
  canClose?: boolean;
  /** Extra classes for the dialog panel (width, padding, layout). */
  className?: string;
  /** Optional handle on the dialog element (e.g. to move focus into it). */
  dialogRef?: RefObject<HTMLDivElement | null>;
  children: ReactNode;
};

type DialogCloseButtonProps = {
  label: string;
  onClick: () => void;
  buttonRef?: RefObject<HTMLButtonElement | null>;
  className?: string;
};

/** Square icon close button used in the top-right corner of every dialog. */
export function DialogCloseButton({
  label,
  onClick,
  buttonRef,
  className = "",
}: DialogCloseButtonProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`focus-ring flex h-11 w-11 shrink-0 items-center justify-center border-thick bg-surface text-ink transition-colors hover:bg-ink hover:text-surface focus-visible:bg-ink focus-visible:text-surface ${className}`}
    >
      <X size={22} aria-hidden="true" />
    </button>
  );
}

/** Backdrop + accessible modal panel shared by the project, certification and contact dialogs. */
export function DialogFrame({
  labelledBy,
  onClose,
  canClose = true,
  className = "",
  dialogRef,
  children,
}: DialogFrameProps) {
  const reduced = usePrefersReducedMotion();
  const ownRef = useRef<HTMLDivElement | null>(null);
  const ref = dialogRef ?? ownRef;
  useDialog(ref, { onClose, canClose });

  // Close only when the press also started on the backdrop: a text-selection drag that begins
  // inside the panel and ends outside fires `click` on the backdrop too.
  const pressedBackdrop = useRef(false);
  const onBackdropMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    pressedBackdrop.current = e.target === e.currentTarget;
  };
  const onBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
    const startedOnBackdrop = pressedBackdrop.current;
    pressedBackdrop.current = false;
    if (startedOnBackdrop && e.target === e.currentTarget && canClose) onClose();
  };

  return (
    <motion.div
      data-lenis-prevent=""
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduced ? undefined : { opacity: 0 }}
      transition={{ duration: 0.2 }}
      onMouseDown={onBackdropMouseDown}
      onClick={onBackdropClick}
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-[#17191b]/80 p-3 sm:items-center sm:p-6"
    >
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        initial={reduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduced ? undefined : { opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
        className={`relative my-auto w-full border-thick bg-surface text-ink shadow-hard outline-none ${className}`}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
