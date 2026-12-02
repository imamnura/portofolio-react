import { act, renderHook } from "@testing-library/react";
import type { FormEvent } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CONTACT_CLOSE_MS,
  CONTACT_RESET_MS,
  CONTACT_SUBMIT_MS,
  useContactForm,
} from "../useContactForm";

function fakeSubmit() {
  return { preventDefault: vi.fn() } as unknown as FormEvent<HTMLFormElement>;
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("useContactForm", () => {
  it("runs idle -> submitting -> success -> close -> idle", () => {
    const onDone = vi.fn();
    const { result } = renderHook(() => useContactForm(onDone));
    expect(result.current.status).toBe("idle");

    const e = fakeSubmit();
    act(() => result.current.submit(e));
    expect(e.preventDefault).toHaveBeenCalled();
    expect(result.current.status).toBe("submitting");

    act(() => vi.advanceTimersByTime(CONTACT_SUBMIT_MS - 1));
    expect(result.current.status).toBe("submitting");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.status).toBe("success");
    expect(onDone).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(CONTACT_CLOSE_MS));
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("success");

    act(() => vi.advanceTimersByTime(CONTACT_RESET_MS));
    expect(result.current.status).toBe("idle");
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("ignores a second submit while one is in flight", () => {
    const onDone = vi.fn();
    const { result } = renderHook(() => useContactForm(onDone));
    act(() => result.current.submit(fakeSubmit()));
    act(() => result.current.submit(fakeSubmit()));
    act(() => vi.advanceTimersByTime(CONTACT_SUBMIT_MS + CONTACT_CLOSE_MS + CONTACT_RESET_MS));
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("idle");
  });

  it("uses the latest onDone callback", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { result, rerender } = renderHook(({ cb }) => useContactForm(cb), {
      initialProps: { cb: first },
    });
    act(() => result.current.submit(fakeSubmit()));
    rerender({ cb: second });
    act(() => vi.advanceTimersByTime(CONTACT_SUBMIT_MS + CONTACT_CLOSE_MS));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("dismiss cancels the pending auto-close and resets after the exit delay", () => {
    const onDone = vi.fn();
    const { result } = renderHook(() => useContactForm(onDone));
    act(() => result.current.submit(fakeSubmit()));
    act(() => vi.advanceTimersByTime(CONTACT_SUBMIT_MS));
    expect(result.current.status).toBe("success");

    act(() => result.current.dismiss());
    expect(result.current.status).toBe("success");
    act(() => vi.advanceTimersByTime(CONTACT_RESET_MS));
    expect(result.current.status).toBe("idle");

    act(() => vi.advanceTimersByTime(CONTACT_CLOSE_MS * 2));
    expect(onDone).not.toHaveBeenCalled();
  });

  it("dismiss while idle keeps the form idle", () => {
    const { result } = renderHook(() => useContactForm(vi.fn()));
    act(() => result.current.dismiss());
    act(() => vi.advanceTimersByTime(CONTACT_RESET_MS));
    expect(result.current.status).toBe("idle");
    expect(vi.getTimerCount()).toBe(0);
  });

  describe("requestClose (the user closes the dialog)", () => {
    it("closes right away when idle", () => {
      const onDone = vi.fn();
      const { result } = renderHook(() => useContactForm(onDone));
      act(() => result.current.requestClose());
      expect(onDone).toHaveBeenCalledTimes(1);
      expect(result.current.status).toBe("idle");
      expect(vi.getTimerCount()).toBe(0);
    });

    it("is ignored while the message is being sent", () => {
      const onDone = vi.fn();
      const { result } = renderHook(() => useContactForm(onDone));
      act(() => result.current.submit(fakeSubmit()));
      act(() => result.current.requestClose());
      expect(onDone).not.toHaveBeenCalled();
      expect(result.current.status).toBe("submitting");
      // The send is not cancelled.
      act(() => vi.advanceTimersByTime(CONTACT_SUBMIT_MS));
      expect(result.current.status).toBe("success");
    });

    it("on success closes once, cancels the auto-close and resets after the exit", () => {
      const onDone = vi.fn();
      const { result } = renderHook(() => useContactForm(onDone));
      act(() => result.current.submit(fakeSubmit()));
      act(() => vi.advanceTimersByTime(CONTACT_SUBMIT_MS));
      act(() => result.current.requestClose());
      expect(onDone).toHaveBeenCalledTimes(1);
      act(() => vi.advanceTimersByTime(CONTACT_RESET_MS));
      expect(result.current.status).toBe("idle");
      act(() => vi.advanceTimersByTime(CONTACT_CLOSE_MS * 2));
      expect(onDone).toHaveBeenCalledTimes(1);
    });
  });

  it("clears every pending timer on unmount", () => {
    const onDone = vi.fn();
    const { result, unmount } = renderHook(() => useContactForm(onDone));
    act(() => result.current.submit(fakeSubmit()));
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(CONTACT_SUBMIT_MS + CONTACT_CLOSE_MS + CONTACT_RESET_MS);
    expect(onDone).not.toHaveBeenCalled();
  });
});
