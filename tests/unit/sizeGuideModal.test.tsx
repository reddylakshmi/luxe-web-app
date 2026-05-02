import * as React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { SizeGuideModal } from "@/ui/molecules/SizeGuideModal";

describe("SizeGuideModal", () => {
  it("renders nothing when open=false", () => {
    const { container } = render(<SizeGuideModal open={false} onClose={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders the modal when open=true", () => {
    render(<SizeGuideModal open onClose={vi.fn()} />);
    expect(screen.getByText("Size Guide")).toBeInTheDocument();
  });

  it("renders all size rows (XS through XXL)", () => {
    render(<SizeGuideModal open onClose={vi.fn()} />);
    for (const size of ["XS", "S", "M", "L", "XL", "XXL"]) {
      expect(screen.getByRole("cell", { name: size })).toBeInTheDocument();
    }
  });

  it("renders column headers: Size, Chest, Waist, Hips, US Size", () => {
    render(<SizeGuideModal open onClose={vi.fn()} />);
    expect(screen.getByText("Size")).toBeInTheDocument();
    expect(screen.getByText("Chest")).toBeInTheDocument();
    expect(screen.getByText("Waist")).toBeInTheDocument();
    expect(screen.getByText("Hips")).toBeInTheDocument();
    expect(screen.getByText("US Size")).toBeInTheDocument();
  });

  it("calls onClose when the close button is clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<SizeGuideModal open onClose={onClose} />);

    await user.click(screen.getByRole("button", { name: "Close size guide" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("calls onClose when the backdrop is clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { container } = render(<SizeGuideModal open onClose={onClose} />);

    // The backdrop is the first absolute div with the click handler
    const backdrop = container.querySelector("div.absolute.inset-0");
    await user.click(backdrop!);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("calls onClose when Escape key is pressed", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<SizeGuideModal open onClose={onClose} />);

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("does not call onClose on Escape when closed", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<SizeGuideModal open={false} onClose={onClose} />);

    await user.keyboard("{Escape}");
    expect(onClose).not.toHaveBeenCalled();
  });
});
