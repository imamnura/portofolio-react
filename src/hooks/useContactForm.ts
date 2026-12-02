import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import type { ContactStatus } from "../components/modals/ContactModal";

/** Simulated send time before the success state. */
export const CONTACT_SUBMIT_MS = 1500;
/** How long the success state stays up before the dialog closes itself. */
export const CONTACT_CLOSE_MS = 3000;
/** Delay before the form resets, so it does not flash back during the dialog's exit animation. */
export const CONTACT_RESET_MS = 300;

type ContactForm = {
  status: ContactStatus;
  /** Form submit handler: idle -> submitting -> success -> `onDone()` -> idle. */
  submit: (e: FormEvent<HTMLFormElement>) => void;
  /** The dialog was closed by the user: cancel the pending auto-close and reset after the exit. */
  dismiss: () => void;
  /**
   * The user asked to close the dialog (Esc, backdrop, close button). Ignored while the message
   * is being sent; otherwise dismisses the flow and calls `onDone()` to close the dialog.
   */
  requestClose: () => void;
};

/**
 * Mock submit flow for the contact dialog (there is no backend). `onDone` closes the dialog: it
 * runs after the success auto-close and on an accepted `requestClose`. Every timer is tracked and
 * cleared on unmount or dismiss, so nothing fires after the component is gone.
 */
export function useContactForm(onDone: () => void): ContactForm {
  const [status, setStatus] = useState<ContactStatus>("idle");
  const timers = useRef<number[]>([]);
  const busy = useRef(false);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  });

  const clearTimers = useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current = timers.current.filter((t) => t !== id);
      fn();
    }, ms);
    timers.current.push(id);
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const reset = useCallback(() => {
    busy.current = false;
    setStatus("idle");
  }, []);

  const submit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (busy.current) return;
      busy.current = true;
      setStatus("submitting");
      later(() => {
        setStatus("success");
        later(() => {
          onDoneRef.current();
          later(reset, CONTACT_RESET_MS);
        }, CONTACT_CLOSE_MS);
      }, CONTACT_SUBMIT_MS);
    },
    [later, reset],
  );

  const dismiss = useCallback(() => {
    if (!busy.current) return;
    clearTimers();
    later(reset, CONTACT_RESET_MS);
  }, [clearTimers, later, reset]);

  const requestClose = useCallback(() => {
    if (status === "submitting") return;
    dismiss();
    onDoneRef.current();
  }, [status, dismiss]);

  return { status, submit, dismiss, requestClose };
}
