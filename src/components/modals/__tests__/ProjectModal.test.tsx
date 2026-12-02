import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DATA, DICT } from "../../../constants";
import type { Lang } from "../../../constants/dictionary";
import { LangProvider } from "../../../hooks/useLang";
import { mockMatchMedia } from "../../../test/mockMedia";
import type { Project } from "../../../types/portfolio";
import { ProjectModal } from "../ProjectModal";

const live = DATA.projects.find((p) => p.demoUrl.startsWith("http") && p.images.length > 2)!;
const dead = DATA.projects.find((p) => p.demoUrl === "#")!;
const single: Project = { ...live, images: [live.images[0]] };

function renderModal(project: Project, lang: Lang = "en", onClose = vi.fn()) {
  render(
    <LangProvider initial={lang}>
      <ProjectModal project={project} onClose={onClose} />
    </LangProvider>,
  );
  return onClose;
}

function Harness({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  return (
    <LangProvider initial="en">
      <button type="button" onClick={() => setOpen(true)}>
        open dossier
      </button>
      {open ? <ProjectModal project={project} onClose={() => setOpen(false)} /> : null}
    </LangProvider>
  );
}

const slideAlt = (p: Project, i: number, lang: Lang = "en") =>
  `${p.title} (${i} ${DICT[lang].a11y.slideOf} ${p.images.length})`;

/** A real backdrop press: mousedown and click both land on the backdrop. */
function pressBackdrop(dialog: HTMLElement) {
  const backdrop = dialog.parentElement!;
  fireEvent.mouseDown(backdrop);
  fireEvent.click(backdrop);
}

afterEach(() => {
  document.body.style.overflow = "";
});

describe("ProjectModal — content", () => {
  it("is a modal dialog labelled by the project title", () => {
    renderModal(live);
    const dialog = screen.getByRole("dialog", { name: live.title });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(within(dialog).getByRole("heading", { name: live.title })).toBeInTheDocument();
  });

  it("shows the English description, stack heading and every tag", () => {
    renderModal(live);
    expect(screen.getByText(live.descEn)).toBeInTheDocument();
    expect(screen.queryByText(live.descId)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: DICT.en.archives2.stack })).toBeInTheDocument();
    for (const tag of live.tags) expect(screen.getByText(tag)).toBeInTheDocument();
  });

  it("shows Indonesian copy when the language is id", () => {
    renderModal(live, "id");
    expect(screen.getByText(live.descId)).toBeInTheDocument();
    expect(screen.queryByText(live.descEn)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: DICT.id.archives2.stack })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: DICT.id.a11y.closeModal })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: slideAlt(live, 1, "id") })).toBeInTheDocument();
  });

  it("renders a safe external live link for a real demo URL", () => {
    renderModal(live);
    const link = screen.getByRole("link", { name: new RegExp(DICT.en.archives2.live, "i") });
    expect(link).toHaveAttribute("href", live.demoUrl);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it('never renders a live link when demoUrl is "#"', () => {
    renderModal(dead);
    const dialog = screen.getByRole("dialog", { name: dead.title });
    expect(within(dialog).queryAllByRole("link")).toHaveLength(0);
    expect(dialog.querySelector('a[href="#"]')).toBeNull();
    expect(screen.queryByText(DICT.en.archives2.live)).not.toBeInTheDocument();
    expect(screen.queryByText(DICT.en.projects.liveDemo)).not.toBeInTheDocument();
  });
});

describe("ProjectModal — carousel", () => {
  let restore: () => void;
  beforeEach(() => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
  });
  afterEach(() => restore());

  it("starts on the first image with a localized alt and live counter", () => {
    renderModal(live);
    expect(screen.getByRole("img", { name: slideAlt(live, 1) })).toHaveAttribute(
      "src",
      live.images[0],
    );
    expect(screen.getByText(`1 ${DICT.en.a11y.slideOf} ${live.images.length}`)).toHaveAttribute(
      "aria-live",
      "polite",
    );
  });

  it("moves forward and backward with wrap-around", () => {
    renderModal(live);
    const next = screen.getByRole("button", { name: DICT.en.a11y.nextImage });
    const prev = screen.getByRole("button", { name: DICT.en.a11y.previousImage });

    fireEvent.click(prev);
    expect(screen.getByRole("img", { name: slideAlt(live, live.images.length) })).toBeVisible();
    fireEvent.click(next);
    expect(screen.getByRole("img", { name: slideAlt(live, 1) })).toBeVisible();
    fireEvent.click(next);
    expect(screen.getByRole("img", { name: slideAlt(live, 2) })).toHaveAttribute(
      "src",
      live.images[1],
    );
  });

  it("has one labelled dot per image with aria-current on the active one", () => {
    renderModal(live);
    const n = live.images.length;
    const dots = live.images.map((_, i) =>
      screen.getByRole("button", {
        name: `${DICT.en.a11y.goToSlide} ${i + 1} ${DICT.en.a11y.slideOf} ${n}`,
      }),
    );
    expect(dots[0]).toHaveAttribute("aria-current", "true");
    fireEvent.click(dots[n - 1]);
    expect(dots[n - 1]).toHaveAttribute("aria-current", "true");
    expect(dots[0]).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("img", { name: slideAlt(live, n) })).toBeVisible();
  });

  it("hides carousel controls for a single image", () => {
    renderModal(single);
    expect(screen.queryByRole("button", { name: DICT.en.a11y.nextImage })).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: new RegExp(DICT.en.a11y.goToSlide) }),
    ).not.toBeInTheDocument();
  });

  it("does not close the dialog when using the carousel", () => {
    const onClose = renderModal(live);
    fireEvent.click(screen.getByRole("button", { name: DICT.en.a11y.nextImage }));
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("ProjectModal — carousel edge cases", () => {
  let restore: () => void;
  beforeEach(() => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
  });
  afterEach(() => restore());

  it("renders no image and no controls when the project has no images", () => {
    renderModal({ ...live, images: [] });
    const dialog = screen.getByRole("dialog", { name: live.title });
    expect(dialog.querySelector("img")).toBeNull();
    expect(screen.queryByRole("button", { name: DICT.en.a11y.nextImage })).not.toBeInTheDocument();
    expect(screen.getByText(live.descEn)).toBeInTheDocument();
  });

  it("resets to the first image when the project changes", () => {
    const other = DATA.projects.find((p) => p !== live && p.images.length > 1)!;
    const { rerender } = render(
      <LangProvider initial="en">
        <ProjectModal project={live} onClose={vi.fn()} />
      </LangProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: DICT.en.a11y.previousImage }));
    expect(screen.getByRole("img", { name: slideAlt(live, live.images.length) })).toBeVisible();

    rerender(
      <LangProvider initial="en">
        <ProjectModal project={other} onClose={vi.fn()} />
      </LangProvider>,
    );
    expect(screen.getByRole("img", { name: slideAlt(other, 1) })).toHaveAttribute(
      "src",
      other.images[0],
    );
  });

  it("handles duplicate image URLs without key collisions", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const dup: Project = { ...live, images: [live.images[0], live.images[0]] };
    renderModal(dup);
    const dots = dup.images.map((_, i) =>
      screen.getByRole("button", {
        name: `${DICT.en.a11y.goToSlide} ${i + 1} ${DICT.en.a11y.slideOf} 2`,
      }),
    );
    fireEvent.click(dots[1]);
    expect(dots[1]).toHaveAttribute("aria-current", "true");
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });
});

describe("ProjectModal — animated carousel", () => {
  it("swaps the image after the transition when motion is allowed", async () => {
    renderModal(live);
    fireEvent.click(screen.getByRole("button", { name: DICT.en.a11y.nextImage }));
    await waitFor(() =>
      expect(screen.getByRole("img", { name: slideAlt(live, 2) })).toBeInTheDocument(),
    );
  });
});

describe("ProjectModal — dialog behaviour", () => {
  it("closes on Escape", () => {
    const onClose = renderModal(live);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on backdrop click but not on clicks inside the dialog", () => {
    const onClose = renderModal(live);
    const dialog = screen.getByRole("dialog");
    fireEvent.click(dialog);
    fireEvent.click(screen.getByText(live.descEn));
    expect(onClose).not.toHaveBeenCalled();
    pressBackdrop(dialog);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes from the close button", () => {
    const onClose = renderModal(live);
    fireEvent.click(screen.getByRole("button", { name: DICT.en.a11y.closeModal }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("moves focus in, traps it, locks scroll and returns focus on close", async () => {
    const user = userEvent.setup();
    render(<Harness project={live} />);
    const opener = screen.getByRole("button", { name: "open dossier" });
    await user.click(opener);

    const dialog = screen.getByRole("dialog", { name: live.title });
    const close = within(dialog).getByRole("button", { name: DICT.en.a11y.closeModal });
    expect(document.activeElement).toBe(close);
    expect(document.body.style.overflow).toBe("hidden");

    await user.tab({ shift: true });
    expect(document.activeElement).toBe(
      within(dialog).getByRole("link", { name: new RegExp(DICT.en.archives2.live, "i") }),
    );
    await user.tab();
    expect(document.activeElement).toBe(close);
    for (let i = 0; i < 8; i++) {
      await user.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(opener);
    expect(document.body.style.overflow).toBe("");
  });
});
