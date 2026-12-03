import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DICT } from "../../../constants/dictionary";
import { LangProvider } from "../../../hooks/useLang";
import { MOTION_STORAGE_KEY, MotionProvider } from "../../../hooks/useMotionPreference";
import { mockMatchMedia } from "../../../test/mockMedia";
import { MOTION_HINT_KEY, MotionHint } from "../MotionHint";

const en = DICT.en.motion;

function renderHint(lang: "en" | "id" = "en") {
  return render(
    <MotionProvider>
      <LangProvider initial={lang}>
        <MotionHint />
      </LangProvider>
    </MotionProvider>,
  );
}

let restore: (() => void) | undefined;
afterEach(() => {
  restore?.();
  restore = undefined;
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe("MotionHint", () => {
  it("is not shown when the OS allows motion", () => {
    const { container } = renderHint();
    expect(container).toBeEmptyDOMElement();
  });

  it("explains the OS reduce request in a status region and offers to turn Motion on", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    renderHint();
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent(en.hint);
    expect(screen.getByRole("button", { name: en.hintOn })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: en.hintDismiss })).toBeInTheDocument();
  });

  it("sits in a labelled region (landmark) with the message as the status", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    renderHint();
    const region = screen.getByRole("region", { name: en.hintRegion });
    const status = screen.getByRole("status");
    expect(region).toContainElement(status);
    expect(status).toHaveTextContent(en.hint);
    expect(region).toContainElement(screen.getByRole("button", { name: en.hintOn }));
  });

  it("is bilingual", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    renderHint("id");
    expect(screen.getByRole("status")).toHaveTextContent(DICT.id.motion.hint);
    expect(screen.getByRole("button", { name: DICT.id.motion.hintOn })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: DICT.id.motion.hintRegion })).toBeInTheDocument();
  });

  it("turns Motion on and goes away", async () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    renderHint();
    await userEvent.click(screen.getByRole("button", { name: en.hintOn }));
    expect(window.localStorage.getItem(MOTION_STORAGE_KEY)).toBe("on");
    expect(document.documentElement.dataset.motion).toBe("on");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("stays dismissed across mounts once closed", async () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    const first = renderHint();
    await userEvent.click(screen.getByRole("button", { name: en.hintDismiss }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(window.localStorage.getItem(MOTION_HINT_KEY)).toBe("dismissed");
    // Dismissing does not change the mode: the site keeps following the OS.
    expect(window.localStorage.getItem(MOTION_STORAGE_KEY)).toBeNull();
    first.unmount();
    const { container } = renderHint();
    expect(container).toBeEmptyDOMElement();
  });

  it("is not shown once the user picked a mode explicitly", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    window.localStorage.setItem(MOTION_STORAGE_KEY, "off");
    const { container } = renderHint();
    expect(container).toBeEmptyDOMElement();
  });

  it("still works when storage is blocked", async () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    renderHint();
    await userEvent.click(screen.getByRole("button", { name: en.hintDismiss }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
