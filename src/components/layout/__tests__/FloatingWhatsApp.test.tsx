import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DATA, DICT } from "../../../constants";
import { LangProvider } from "../../../hooks/useLang";
import { FloatingWhatsApp } from "../FloatingWhatsApp";

type IOCallback = (entries: Partial<IntersectionObserverEntry>[]) => void;

let callbacks: IOCallback[] = [];
let observed: Element[] = [];
const disconnect = vi.fn();
const originalIO = window.IntersectionObserver;

class IOStub {
  constructor(cb: IOCallback) {
    callbacks.push(cb);
  }
  observe(el: Element) {
    observed.push(el);
  }
  unobserve() {}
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
  window.IntersectionObserver = IOStub as unknown as typeof IntersectionObserver;
});
afterEach(() => {
  window.IntersectionObserver = originalIO;
});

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
