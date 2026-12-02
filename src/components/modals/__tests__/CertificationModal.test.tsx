import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DICT } from "../../../constants";
import type { Lang } from "../../../constants/dictionary";
import { LangProvider } from "../../../hooks/useLang";
import type { Certification } from "../../../types/portfolio";
import { CertificationModal } from "../CertificationModal";

const mockCert: Certification = {
  title: "React Advanced",
  issuer: "Test Issuer",
  descId: "Deskripsi dalam bahasa Indonesia",
  descEn: "Description in English",
};

function renderModal(lang: Lang = "en", onClose = vi.fn()) {
  render(
    <LangProvider initial={lang}>
      <CertificationModal cert={mockCert} onClose={onClose} />
    </LangProvider>,
  );
  return onClose;
}

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <LangProvider initial="en">
      <button type="button" onClick={() => setOpen(true)}>
        open cert
      </button>
      {open ? <CertificationModal cert={mockCert} onClose={() => setOpen(false)} /> : null}
    </LangProvider>
  );
}

/** A real backdrop press: mousedown and click both land on the backdrop. */
function pressBackdrop(dialog: HTMLElement) {
  const backdrop = dialog.parentElement!;
  fireEvent.mouseDown(backdrop);
  fireEvent.click(backdrop);
}

afterEach(() => {
  document.body.style.overflow = "";
});

describe("CertificationModal", () => {
  it("is a modal dialog labelled by the certification title", () => {
    renderModal();
    const dialog = screen.getByRole("dialog", { name: mockCert.title });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(within(dialog).getByRole("heading", { name: mockCert.title })).toBeInTheDocument();
  });

  it("renders the issuer name", () => {
    renderModal();
    expect(screen.getByText("Test Issuer")).toBeInTheDocument();
  });

  it("shows the English description when lang is en", () => {
    renderModal("en");
    expect(screen.getByText("Description in English")).toBeInTheDocument();
    expect(screen.queryByText("Deskripsi dalam bahasa Indonesia")).not.toBeInTheDocument();
  });

  it("shows the Indonesian description and labels when lang is id", () => {
    renderModal("id");
    expect(screen.getByText("Deskripsi dalam bahasa Indonesia")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: DICT.id.a11y.closeModal })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: DICT.id.contactModal.close })).toBeInTheDocument();
  });

  it("calls onClose from the labelled close button", () => {
    const onClose = renderModal();
    fireEvent.click(screen.getByRole("button", { name: DICT.en.a11y.closeModal }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose from the bottom close button", () => {
    const onClose = renderModal();
    fireEvent.click(screen.getByRole("button", { name: DICT.en.contactModal.close }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on Escape and on backdrop click, not on clicks inside", () => {
    const onClose = renderModal();
    const dialog = screen.getByRole("dialog");
    fireEvent.click(screen.getByText("Description in English"));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
    pressBackdrop(dialog);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("moves focus in, traps it and returns focus to the opener", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "open cert" });
    await user.click(opener);

    const top = screen.getByRole("button", { name: DICT.en.a11y.closeModal });
    const bottom = screen.getByRole("button", { name: DICT.en.contactModal.close });
    expect(document.activeElement).toBe(top);
    await user.tab();
    expect(document.activeElement).toBe(bottom);
    await user.tab();
    expect(document.activeElement).toBe(top);
    expect(document.body.style.overflow).toBe("hidden");

    await user.click(bottom);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(opener);
    expect(document.body.style.overflow).toBe("");
  });
});
