import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DICT } from "../../../../constants";
import { LangProvider } from "../../../../hooks/useLang";
import { mockMatchMedia } from "../../../../test/mockMedia";
import { BootSequence } from "../BootSequence";

const BOOT_KEY = "af:booted";

function renderBoot(onDone = vi.fn()) {
  const utils = render(
    <LangProvider initial="en">
      <BootSequence onDone={onDone} />
    </LangProvider>,
  );
  return { ...utils, onDone };
}

describe("BootSequence", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    window.sessionStorage.clear();
  });

  it("renders nothing and calls onDone once when the session already booted", () => {
    window.sessionStorage.setItem(BOOT_KEY, "1");
    const { container, onDone } = renderBoot();
    expect(container).toBeEmptyDOMElement();
    expect(onDone).toHaveBeenCalledTimes(1);
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("renders nothing and calls onDone once under reduced motion", () => {
    const restore = mockMatchMedia(["prefers-reduced-motion"]);
    try {
      const { container, onDone } = renderBoot();
      expect(container).toBeEmptyDOMElement();
      expect(onDone).toHaveBeenCalledTimes(1);
    } finally {
      restore();
    }
  });

  it("Skip calls onDone once and stores the booted flag", () => {
    const { onDone } = renderBoot();
    const skip = screen.getByRole("button", { name: DICT.en.hero2.skipBoot });
    expect(onDone).not.toHaveBeenCalled();
    fireEvent.click(skip);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(window.sessionStorage.getItem(BOOT_KEY)).toBe("1");
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: DICT.en.hero2.skipBoot })).toBeNull();
  });

  it("Escape skips the sequence", () => {
    const { onDone } = renderBoot();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("reveals boot lines progressively and finishes by 1600 ms", () => {
    const { container, onDone } = renderBoot();
    const lines = () => container.querySelectorAll("[data-boot-line][data-shown='true']");
    expect(lines()).toHaveLength(0);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(lines().length).toBeGreaterThan(0);
    expect(lines().length).toBeLessThan(DICT.en.boot.lines.length);
    expect(onDone).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(lines()).toHaveLength(DICT.en.boot.lines.length);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(window.sessionStorage.getItem(BOOT_KEY)).toBe("1");
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(container).toBeEmptyDOMElement();
  });

  it("still boots when sessionStorage throws", () => {
    const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const setSpy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    try {
      const { onDone } = renderBoot();
      fireEvent.click(screen.getByRole("button", { name: DICT.en.hero2.skipBoot }));
      expect(onDone).toHaveBeenCalledTimes(1);
    } finally {
      spy.mockRestore();
      setSpy.mockRestore();
    }
  });
});
