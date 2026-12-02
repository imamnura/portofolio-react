import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DATA, DICT } from "../../../constants";
import { LangProvider } from "../../../hooks/useLang";
import { FloatingWhatsApp } from "../FloatingWhatsApp";

type IOCallback = (entries: Partial<IntersectionObserverEntry>[]) => void;

let callbacks: IOCallback[] = [];
let observed: Element[] = [];
const disconnect = vi.fn();
const unobserve = vi.fn();
const originalIO = window.IntersectionObserver;

// Manual rAF queue so frame timing is deterministic.
let frames = new Map<number, FrameRequestCallback>();
let nextFrame = 1;
const flushFrames = () => {
  const pending = Array.from(frames.values());
  frames = new Map();
  for (const cb of pending) cb(performance.now());
};

class IOStub {
  constructor(cb: IOCallback) {
    callbacks.push(cb);
  }
  observe(el: Element) {
    observed.push(el);
  }
  unobserve(el: Element) {
    unobserve(el);
  }
  disconnect() {
    disconnect();
  }
  takeRecords() {
    return [];
  }
}

beforeEach(() => {
  callbacks = [];
  observed = [];
  disconnect.mockClear();
  unobserve.mockClear();
  frames = new Map();
  window.IntersectionObserver = IOStub as unknown as typeof IntersectionObserver;
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
    const id = nextFrame++;
    frames.set(id, cb);
    return id;
  });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
    frames.delete(id);
  });
});
afterEach(() => {
  window.IntersectionObserver = originalIO;
  vi.restoreAllMocks();
  for (const el of document.body.querySelectorAll(":scope > footer, :scope > #connect")) {
    el.remove();
  }
});

/** Let the MutationObserver deliver its records, then run the scheduled frame. */
async function settleMutations() {
  await act(async () => {
    await Promise.resolve();
  });
  act(() => flushFrames());
}

function wrapWithoutTargets() {
  return render(
    <LangProvider initial="en">
      <FloatingWhatsApp waNumber={DATA.profile.wa} />
    </LangProvider>,
  );
}

function wrap(lang: "en" | "id" = "en") {
  return render(
    <LangProvider initial={lang}>
      <section id="connect">connect</section>
      <footer>footer</footer>
      <FloatingWhatsApp waNumber={DATA.profile.wa} />
    </LangProvider>,
  );
}

describe("FloatingWhatsApp (layout)", () => {
  it("links to wa.me in a new tab with a localized label", () => {
    const { unmount } = wrap("en");
    const link = screen.getByRole("link", { name: DICT.en.a11y.whatsappContact });
    expect(link).toHaveAttribute("href", `https://wa.me/${DATA.profile.wa}`);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link.className).toMatch(/\bh-14\b/);
    expect(link.className).toContain("safe-area-inset-bottom");
    unmount();
    wrap("id");
    expect(screen.getByRole("link", { name: DICT.id.a11y.whatsappContact })).toBeInTheDocument();
  });

  it("hides itself while the connect section or footer is on screen", () => {
    const { unmount } = wrap();
    const link = screen.getByRole("link", { name: DICT.en.a11y.whatsappContact });
    expect(link).toHaveAttribute("data-state", "visible");
    const footer = document.querySelector("footer") as Element;
    expect(observed).toContain(footer);
    expect(observed).toContain(document.getElementById("connect"));

    act(() => {
      for (const cb of callbacks) cb([{ target: footer, isIntersecting: true }]);
    });
    expect(link).toHaveAttribute("data-state", "hidden");
    expect(link).toHaveClass("invisible");
    expect(link).toHaveAttribute("tabindex", "-1");

    act(() => {
      for (const cb of callbacks) cb([{ target: footer, isIntersecting: false }]);
    });
    expect(link).toHaveAttribute("data-state", "visible");
    expect(link).not.toHaveClass("invisible");

    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});

describe("FloatingWhatsApp (lazy targets)", () => {
  it("tracks a target that appears after mount and hides while it is on screen", async () => {
    wrapWithoutTargets();
    const link = screen.getByRole("link", { name: DICT.en.a11y.whatsappContact });
    expect(observed).toHaveLength(0);

    const footer = document.createElement("footer");
    document.body.append(footer);
    await settleMutations();
    expect(observed).toContain(footer);

    act(() => {
      for (const cb of callbacks) cb([{ target: footer, isIntersecting: true }]);
    });
    expect(link).toHaveAttribute("data-state", "hidden");
    expect(link).toHaveClass("invisible");
  });

  it("un-hides when the intersecting target is removed from the DOM", async () => {
    wrapWithoutTargets();
    const link = screen.getByRole("link", { name: DICT.en.a11y.whatsappContact });
    const footer = document.createElement("footer");
    document.body.append(footer);
    await settleMutations();
    act(() => {
      for (const cb of callbacks) cb([{ target: footer, isIntersecting: true }]);
    });
    expect(link).toHaveAttribute("data-state", "hidden");

    footer.remove();
    await settleMutations();
    expect(unobserve).toHaveBeenCalledWith(footer);
    expect(link).toHaveAttribute("data-state", "visible");
    expect(link).not.toHaveClass("invisible");
  });

  it("disconnects both observers and cancels a pending frame on unmount", async () => {
    const moDisconnect = vi.spyOn(MutationObserver.prototype, "disconnect");
    const { unmount } = wrapWithoutTargets();
    document.body.append(document.createElement("footer"));
    await act(async () => {
      await Promise.resolve();
    });
    expect(frames.size).toBe(1);

    unmount();
    expect(disconnect).toHaveBeenCalled();
    expect(moDisconnect).toHaveBeenCalled();
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
    expect(frames.size).toBe(0);
    expect(() => flushFrames()).not.toThrow();
  });
});
