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
  "[tabindex]",
]
  .map((s) => `${s}:not([tabindex='-1'])`)
  .join(",");

/**
 * Whether `el` can actually take Tab focus. Uses attributes plus getComputedStyle (display /
 * visibility) on the element and its ancestors up to `root`, not getClientRects: jsdom has no
 * layout and reports empty rects for every element, while computed display/visibility work in
 * both jsdom (inline styles) and browsers (inline and stylesheet rules, e.g. Tailwind `hidden`).
 */
function isTabbable(el: HTMLElement, root: HTMLElement): boolean {
  if (el.closest("[inert],[hidden],[aria-hidden='true'],fieldset[disabled]")) return false;
  if (getComputedStyle(el).visibility === "hidden") return false;
  for (let node: HTMLElement | null = el; node && node !== root; node = node.parentElement) {
    if (getComputedStyle(node).display === "none") return false;
  }
  return true;
}

function focusablesIn(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) =>
    isTabbable(el, root),
  );
}

/** Body scroll lock shared by every open dialog: the original value is restored by the last one. */
let lockCount = 0;
let savedOverflow = "";

function lockScroll(): void {
  if (lockCount === 0) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  lockCount += 1;
}

function unlockScroll(): void {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) document.body.style.overflow = savedOverflow;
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
    lockScroll();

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
      unlockScroll();
      if (opener?.isConnected) opener.focus();
    };
  }, [ref]);
}
