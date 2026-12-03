import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DICT } from "../../../constants/dictionary";
import { NAV_SECTIONS } from "../../../constants/sections";
import { LangProvider } from "../../../hooks/useLang";
import { ModalsProvider } from "../../../hooks/useModals";
import { MOTION_STORAGE_KEY, MotionProvider } from "../../../hooks/useMotionPreference";
import { ThemeProvider } from "../../../hooks/useTheme";
import { Navbar } from "../Navbar";

vi.mock("../../../hooks/useActiveSection", () => ({
  useActiveSection: () => "arsenal",
}));

function wrap(ui: ReactNode, lang: "en" | "id" = "en") {
  return render(
    <MotionProvider>
      <LangProvider initial={lang}>
        <ThemeProvider>
          <ModalsProvider>{ui}</ModalsProvider>
        </ThemeProvider>
      </LangProvider>
    </MotionProvider>,
  );
}

describe("Navbar", () => {
  it("renders a labelled nav landmark with one link per nav section", () => {
    wrap(<Navbar />);
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const links = NAV_SECTIONS.map((id) => nav.querySelector(`a[href="#${id}"]`));
    expect(links.every(Boolean)).toBe(true);
    expect(nav.querySelectorAll("a[data-nav-link]")).toHaveLength(NAV_SECTIONS.length);
  });

  it("marks the active section with aria-current", () => {
    wrap(<Navbar />);
    const active = document.querySelectorAll('a[data-nav-link][aria-current="true"]');
    expect(active).toHaveLength(1);
    expect(active[0]).toHaveAttribute("href", "#arsenal");
  });

  it("has a Contact CTA to #connect", () => {
    wrap(<Navbar />);
    expect(screen.getByRole("link", { name: "Connect" })).toHaveAttribute("href", "#connect");
  });

  it("toggles theme with aria-pressed", async () => {
    wrap(<Navbar />);
    const btn = screen.getByRole("button", { name: "Toggle light/dark theme" });
    const before = btn.getAttribute("aria-pressed");
    await userEvent.click(btn);
    expect(btn.getAttribute("aria-pressed")).not.toBe(before);
  });

  it("switches language and shows the ID label", async () => {
    wrap(<Navbar />);
    const btn = screen.getByRole("button", { name: /switch language/i });
    expect(btn).toHaveTextContent("EN");
    await userEvent.click(btn);
    expect(btn).toHaveTextContent("ID");
    expect(btn).toHaveAttribute("aria-pressed", "true");
  });

  it("starts the language button's name with its visible code (WCAG 2.5.3 label in name)", async () => {
    wrap(<Navbar />);
    const btn = screen.getByRole("button", { name: /switch language/i });
    expect(btn).toHaveAccessibleName("EN, Switch language");
    await userEvent.click(btn);
    expect(btn).toHaveAccessibleName("ID, Ganti bahasa");
  });

  it("opens the mobile menu, closes on Escape and on link click", async () => {
    wrap(<Navbar />);
    const btn = screen.getByRole("button", { name: "Open menu" });
    expect(btn).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(btn);
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    act(() => {
      fireEvent.keyDown(document, { key: "Escape" });
    });
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const mobileLink = document.querySelector('#mobile-menu a[href="#operator"]') as HTMLElement;
    await userEvent.click(mobileLink);
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("keeps the open mobile menu links inside the main navigation landmark", async () => {
    wrap(<Navbar />);
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const menu = document.getElementById("mobile-menu");
    expect(menu).not.toBeNull();
    expect(nav).toContainElement(menu);
    expect(screen.getAllByRole("navigation")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute(
      "aria-controls",
      "mobile-menu",
    );
  });

  it("returns focus to the toggle when Escape closes the menu", async () => {
    wrap(<Navbar />);
    await userEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const link = document.querySelector('#mobile-menu a[href="#operator"]') as HTMLElement;
    link.focus();
    expect(document.activeElement).toBe(link);
    await userEvent.keyboard("{Escape}");
    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(toggle);
  });

  it("does not steal focus on Escape while the menu is closed", async () => {
    wrap(<Navbar />);
    const lang = screen.getByRole("button", { name: /switch language/i });
    lang.focus();
    await userEvent.keyboard("{Escape}");
    expect(document.activeElement).toBe(lang);
  });
});

describe("Navbar Motion control", () => {
  const en = DICT.en.motion;
  const id = DICT.id.motion;
  const html = document.documentElement;

  afterEach(() => {
    window.localStorage.clear();
  });

  const motionButton = (label: string = en.label) =>
    screen.getByRole("button", { name: new RegExp(`^${label}:`) });

  it("is a labelled button whose name starts with its visible text and states the mode", () => {
    wrap(<Navbar />);
    const btn = motionButton();
    expect(btn).toHaveAccessibleName(
      `${en.label}: ${en.modes.system} — ${en.describe.system}, ${en.change}`,
    );
    // Label in name (WCAG 2.5.3): the visible text is part of the accessible name.
    const visible = btn.textContent?.trim() ?? "";
    expect(visible).toContain(en.modes.system);
    expect(btn.getAttribute("aria-label")).toContain(visible);
    expect(btn).toHaveAttribute("data-motion-mode", "system");
  });

  it("cycles Auto -> On -> Off -> Auto, persists the mode and drives html[data-motion]", async () => {
    const user = userEvent.setup();
    wrap(<Navbar />);
    await user.click(motionButton());
    expect(motionButton()).toHaveAttribute("data-motion-mode", "on");
    expect(window.localStorage.getItem(MOTION_STORAGE_KEY)).toBe("on");
    expect(html.dataset.motion).toBe("on");

    await user.click(motionButton());
    expect(motionButton()).toHaveAttribute("data-motion-mode", "off");
    expect(window.localStorage.getItem(MOTION_STORAGE_KEY)).toBe("off");
    expect(html.dataset.motion).toBe("off");

    await user.click(motionButton());
    expect(motionButton()).toHaveAttribute("data-motion-mode", "system");
    expect(window.localStorage.getItem(MOTION_STORAGE_KEY)).toBe("system");
  });

  it("is keyboard operable and announces the new mode politely", async () => {
    const user = userEvent.setup();
    wrap(<Navbar />);
    const status = screen.getByTestId("motion-announcer");
    expect(status).toHaveAttribute("role", "status");
    expect(status).toBeEmptyDOMElement();
    motionButton().focus();
    await user.keyboard("{Enter}");
    expect(motionButton()).toHaveAttribute("data-motion-mode", "on");
    expect(status).toHaveTextContent(`${en.label}: ${en.modes.on}`);
    await user.keyboard(" ");
    expect(status).toHaveTextContent(`${en.label}: ${en.modes.off}`);
  });

  it("is labelled in Indonesian too", () => {
    wrap(<Navbar />, "id");
    expect(motionButton(id.label)).toHaveAccessibleName(
      `${id.label}: ${id.modes.system} — ${id.describe.system}, ${id.change}`,
    );
  });

  it("starts from the stored mode", () => {
    window.localStorage.setItem(MOTION_STORAGE_KEY, "off");
    wrap(<Navbar />);
    expect(motionButton()).toHaveAttribute("data-motion-mode", "off");
    expect(motionButton()).toHaveAccessibleName(
      `${en.label}: ${en.modes.off} — ${en.describe.off}, ${en.change}`,
    );
  });
});
