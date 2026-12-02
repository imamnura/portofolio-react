import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DialogFrame } from "../DialogFrame";

function renderFrame(canClose = true) {
  const onClose = vi.fn();
  render(
    <DialogFrame labelledBy="frame-title" onClose={onClose} canClose={canClose}>
      <h3 id="frame-title">Frame title</h3>
      <p>Selectable body text</p>
      <button type="button">inside</button>
    </DialogFrame>,
  );
  const dialog = screen.getByRole("dialog", { name: "Frame title" });
  const backdrop = dialog.parentElement!;
  return { onClose, dialog, backdrop };
}

afterEach(() => {
  document.body.style.overflow = "";
});

describe("DialogFrame backdrop", () => {
  it("does not close when a text-selection drag starts inside and ends on the backdrop", () => {
    const { onClose, backdrop } = renderFrame();
    fireEvent.mouseDown(screen.getByText("Selectable body text"));
    fireEvent.click(backdrop);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("closes when both press and click happen on the backdrop", () => {
    const { onClose, backdrop } = renderFrame();
    fireEvent.mouseDown(backdrop);
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on a real pointer click on the backdrop", async () => {
    const user = userEvent.setup();
    const { onClose, backdrop } = renderFrame();
    await user.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("resets the press after each click (a later bare click does not close)", () => {
    const { onClose, backdrop } = renderFrame();
    fireEvent.mouseDown(backdrop);
    fireEvent.click(backdrop);
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not close on clicks inside the panel", async () => {
    const user = userEvent.setup();
    const { onClose, dialog } = renderFrame();
    await user.click(screen.getByRole("button", { name: "inside" }));
    await user.click(screen.getByText("Selectable body text"));
    await user.click(dialog);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("ignores backdrop clicks while canClose is false", async () => {
    const user = userEvent.setup();
    const { onClose, backdrop } = renderFrame(false);
    await user.click(backdrop);
    expect(onClose).not.toHaveBeenCalled();
  });
});
