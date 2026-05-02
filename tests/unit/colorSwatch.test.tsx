import * as React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ColorSwatch } from "@/ui/atoms/ColorSwatch";

describe("ColorSwatch", () => {
  it("renders a button with the color name as aria-label", () => {
    render(<ColorSwatch color="Navy" colorHex="#1B2A4A" />);
    expect(screen.getByRole("button", { name: "Navy" })).toBeInTheDocument();
  });

  it("applies the colorHex as inline background-color", () => {
    render(<ColorSwatch color="Sage" colorHex="#7B9E87" />);
    const btn = screen.getByRole("button", { name: "Sage" });
    expect(btn).toHaveStyle({ backgroundColor: "#7B9E87" });
  });

  it("sets aria-pressed=false when not selected", () => {
    render(<ColorSwatch color="Black" colorHex="#1A1A1A" selected={false} />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false");
  });

  it("sets aria-pressed=true when selected", () => {
    render(<ColorSwatch color="Black" colorHex="#1A1A1A" selected />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  });

  it("calls onClick when clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<ColorSwatch color="White" colorHex="#FFFFFF" onClick={onClick} />);
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("adds a border to light colors (white)", () => {
    render(<ColorSwatch color="White" colorHex="#FFFFFF" />);
    const btn = screen.getByRole("button", { name: "White" });
    expect(btn).toHaveStyle({ border: "1px solid #d0d0d0" });
  });

  it("does not add a border to dark colors", () => {
    render(<ColorSwatch color="Black" colorHex="#1A1A1A" />);
    const btn = screen.getByRole("button", { name: "Black" });
    // Dark colors have no border style set
    expect(btn.style.border).toBe("");
  });

  it("applies smaller dimensions for size='sm'", () => {
    const { container } = render(<ColorSwatch color="Red" colorHex="#FF0000" size="sm" />);
    expect(container.firstChild).toHaveClass("h-4", "w-4");
  });

  it("applies larger dimensions for size='md' (default)", () => {
    const { container } = render(<ColorSwatch color="Red" colorHex="#FF0000" />);
    expect(container.firstChild).toHaveClass("h-6", "w-6");
  });
});
