import { type RefObject, useEffect, useRef } from "react";

const FOCUSABLE = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "[contenteditable='true']",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function focusablesIn(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.closest("[inert],[hidden]") && el.getAttribute("aria-hidden") !== "true",
  );
}

type UseDialogOptions = {
  onClose: () => void;
  /** When false, Escape is ignored (e.g. while a form is submitting). Defaults to true. */
  canClose?: boolean;
};

/**
 * Modal dialog behaviour for the element `ref` points to (give it tabIndex={-1}):
 * moves focus inside on mount, traps Tab/Shift+Tab, closes on Escape, locks body scroll,
 * and restores focus to the previously focused element on unmount.
 */
export function useDialog<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { onClose, canClose = true }: UseDialogOptions,
): void {
  const latest = useRef({ onClose, canClose });

  useEffect(() => {
    latest.current = { onClose, canClose };
  });

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    (focusablesIn(container)[0] ?? container).focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (latest.current.canClose) {
          e.preventDefault();
          latest.current.onClose();
        }
        return;
      }
      if (e.key !== "Tab") return;

      const nodes = focusablesIn(container);
      const active = document.activeElement;
      if (nodes.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!(active instanceof Node) || !container.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && (active === first || active === container)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (opener?.isConnected) opener.focus();
    };
  }, [ref]);
}
