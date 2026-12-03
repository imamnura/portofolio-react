import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DICT } from "../../../../constants";
import { LangProvider } from "../../../../hooks/useLang";
import {
  MOTION_STORAGE_KEY,
  MotionProvider,
  useMotionPreference,
} from "../../../../hooks/useMotionPreference";
import { mockMatchMedia } from "../../../../test/mockMedia";
import { BootSequence, shouldSkipBoot } from "../BootSequence";

const BOOT_KEY = "af:booted";

/** Exposes the motion API of the surrounding MotionProvider to the test. */
const grabbed: { api: ReturnType<typeof useMotionPreference> | null } = { api: null };
function Grab() {
  grabbed.api = useMotionPreference();
  return null;
}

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

  it("plays under an OS reduce request when the user turned Motion on", () => {
    const restore = mockMatchMedia(["prefers-reduced-motion"]);
    window.localStorage.setItem(MOTION_STORAGE_KEY, "on");
    try {
      expect(shouldSkipBoot()).toBe(false);
      const onDone = vi.fn();
      render(
        <MotionProvider>
          <LangProvider initial="en">
            <BootSequence onDone={onDone} />
          </LangProvider>
        </MotionProvider>,
      );
      expect(screen.getByRole("button", { name: DICT.en.hero2.skipBoot })).toBeInTheDocument();
      expect(onDone).not.toHaveBeenCalled();
    } finally {
      restore();
      window.localStorage.clear();
    }
  });

  it("is skipped when the user turned Motion off, even if the OS allows motion", () => {
    window.localStorage.setItem(MOTION_STORAGE_KEY, "off");
    try {
      expect(shouldSkipBoot()).toBe(true);
      const { container, onDone } = renderBoot();
      expect(container).toBeEmptyDOMElement();
      expect(onDone).toHaveBeenCalledTimes(1);
    } finally {
      window.localStorage.clear();
    }
  });

  it("drops the overlay at once when Motion is switched off mid-boot", () => {
    const onDone = vi.fn();
    render(
      <MotionProvider>
        <Grab />
        <LangProvider initial="en">
          <BootSequence onDone={onDone} />
        </LangProvider>
      </MotionProvider>,
    );
    expect(screen.getByRole("button", { name: DICT.en.hero2.skipBoot })).toBeInTheDocument();
    act(() => grabbed.api?.setMode("off"));
    expect(screen.queryByRole("button", { name: DICT.en.hero2.skipBoot })).not.toBeInTheDocument();
    expect(onDone).toHaveBeenCalledTimes(1);
    window.localStorage.clear();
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

  it("moves focus to Skip while the overlay shows", () => {
    renderBoot();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: DICT.en.hero2.skipBoot }),
    );
  });

  it("makes the overlay inert and releases focus once it exits", () => {
    const { container } = renderBoot();
    fireEvent.click(screen.getByRole("button", { name: DICT.en.hero2.skipBoot }));
    const overlay = container.querySelector("[data-boot-overlay]");
    expect(overlay).toHaveAttribute("inert");
    expect(document.activeElement).toBe(document.body);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(container).toBeEmptyDOMElement();
    expect(document.activeElement).toBe(document.body);
  });

  it("does not steal focus when bypassed", () => {
    window.sessionStorage.setItem(BOOT_KEY, "1");
    const outside = document.createElement("button");
    document.body.appendChild(outside);
    outside.focus();
    try {
      renderBoot();
      expect(document.activeElement).toBe(outside);
    } finally {
      outside.remove();
    }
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

describe("shouldSkipBoot", () => {
  afterEach(() => {
    window.sessionStorage.clear();
  });

  it("is false when nothing is set", () => {
    window.sessionStorage.clear();
    expect(shouldSkipBoot()).toBe(false);
  });

  it("is true when the session already booted", () => {
    window.sessionStorage.setItem(BOOT_KEY, "1");
    expect(shouldSkipBoot()).toBe(true);
  });

  it("is true under reduced motion", () => {
    const restore = mockMatchMedia(["prefers-reduced-motion"]);
    try {
      expect(shouldSkipBoot()).toBe(true);
    } finally {
      restore();
    }
  });

  it("is false when sessionStorage throws", () => {
    const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    try {
      expect(shouldSkipBoot()).toBe(false);
    } finally {
      spy.mockRestore();
    }
  });
});
