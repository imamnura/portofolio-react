import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, type Mock, vi } from "vitest";
import { LegacyHashRedirect } from "../LegacyHashRedirect";

describe("LegacyHashRedirect", () => {
  let scrollSpy: Mock<(arg?: boolean | ScrollIntoViewOptions) => void>;

  beforeEach(() => {
    document.body.innerHTML = '<section id="archives"></section>';
    scrollSpy = vi.fn<(arg?: boolean | ScrollIntoViewOptions) => void>();
    (document.getElementById("archives") as HTMLElement).scrollIntoView = scrollSpy;
  });
  afterEach(() => {
    window.location.hash = "";
  });

  it("rewrites a legacy hash and scrolls to the section", () => {
    window.location.hash = "#/projects";
    render(<LegacyHashRedirect />);
    expect(window.location.hash).toBe("#archives");
    expect(scrollSpy).toHaveBeenCalledTimes(1);
  });

  it("reacts to hashchange", () => {
    render(<LegacyHashRedirect />);
    expect(scrollSpy).not.toHaveBeenCalled();
    act(() => {
      window.location.hash = "#/projects";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(window.location.hash).toBe("#archives");
    expect(scrollSpy).toHaveBeenCalledTimes(1);
  });

  it("waits for a lazily mounted target section, then scrolls once", async () => {
    document.body.innerHTML = "";
    window.location.hash = "#/skills";
    const { unmount } = render(<LegacyHashRedirect />);
    expect(window.location.hash).toBe("#arsenal");

    const late = document.createElement("section");
    late.id = "arsenal";
    const lateSpy = vi.fn<(arg?: boolean | ScrollIntoViewOptions) => void>();
    late.scrollIntoView = lateSpy;
    await act(async () => {
      document.body.appendChild(late);
      await Promise.resolve();
    });
    expect(lateSpy).toHaveBeenCalledTimes(1);

    // Later DOM changes do not scroll again.
    await act(async () => {
      document.body.appendChild(document.createElement("div"));
      await Promise.resolve();
    });
    expect(lateSpy).toHaveBeenCalledTimes(1);
    unmount();
  });

  it("scrolls to a plain section hash on first load once the section exists", async () => {
    document.body.innerHTML = "";
    window.location.hash = "#records";
    render(<LegacyHashRedirect />);
    const late = document.createElement("section");
    late.id = "records";
    const lateSpy = vi.fn<(arg?: boolean | ScrollIntoViewOptions) => void>();
    late.scrollIntoView = lateSpy;
    await act(async () => {
      document.body.appendChild(late);
      await Promise.resolve();
    });
    expect(window.location.hash).toBe("#records");
    expect(lateSpy).toHaveBeenCalledTimes(1);
  });

  it("does not re-scroll on a plain in-page hashchange", () => {
    render(<LegacyHashRedirect />);
    act(() => {
      window.location.hash = "#archives";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(scrollSpy).not.toHaveBeenCalled();
  });

  it("stops waiting on unmount", async () => {
    document.body.innerHTML = "";
    window.location.hash = "#/experience";
    const moDisconnect = vi.spyOn(MutationObserver.prototype, "disconnect");
    const { unmount } = render(<LegacyHashRedirect />);
    unmount();
    expect(moDisconnect).toHaveBeenCalled();
    moDisconnect.mockRestore();
    const late = document.createElement("section");
    late.id = "missions";
    const lateSpy = vi.fn<(arg?: boolean | ScrollIntoViewOptions) => void>();
    late.scrollIntoView = lateSpy;
    document.body.appendChild(late);
    await Promise.resolve();
    expect(lateSpy).not.toHaveBeenCalled();
  });

  describe("after the web fonts swap in", () => {
    let resolveFonts: () => void = () => {};
    let top = 0;

    beforeEach(() => {
      const ready = new Promise<void>((resolve) => {
        resolveFonts = resolve;
      });
      Object.defineProperty(document, "fonts", { configurable: true, value: { ready } });
      top = 500;
      (document.getElementById("archives") as HTMLElement).getBoundingClientRect = () =>
        ({ top }) as DOMRect;
    });
    afterEach(() => {
      Reflect.deleteProperty(document, "fonts");
    });

    it("re-scrolls once when the target moved", async () => {
      window.location.hash = "#/projects";
      render(<LegacyHashRedirect />);
      expect(scrollSpy).toHaveBeenCalledTimes(1);
      // The swap reflows the text above the section and pushes it down.
      top = 540;
      await act(async () => {
        resolveFonts();
        await Promise.resolve();
      });
      expect(scrollSpy).toHaveBeenCalledTimes(2);
    });

    it("does not re-scroll when the target stayed put", async () => {
      window.location.hash = "#archives";
      render(<LegacyHashRedirect />);
      expect(scrollSpy).toHaveBeenCalledTimes(1);
      await act(async () => {
        resolveFonts();
        await Promise.resolve();
      });
      expect(scrollSpy).toHaveBeenCalledTimes(1);
    });

    it("does not re-scroll after unmount", async () => {
      window.location.hash = "#/projects";
      const { unmount } = render(<LegacyHashRedirect />);
      unmount();
      top = 540;
      await act(async () => {
        resolveFonts();
        await Promise.resolve();
      });
      expect(scrollSpy).toHaveBeenCalledTimes(1);
    });
  });

  it("ignores unknown hashes", () => {
    window.location.hash = "#/nope";
    render(<LegacyHashRedirect />);
    expect(window.location.hash).toBe("#/nope");
    expect(scrollSpy).not.toHaveBeenCalled();
  });
});
