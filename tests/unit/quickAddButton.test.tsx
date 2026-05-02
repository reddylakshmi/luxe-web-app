import * as React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { QuickAddButton } from "@/ui/atoms/QuickAddButton";

// ── Mock useCart ──────────────────────────────────────────────────────────────

const mockMutateAsync = vi.fn();

vi.mock("@/ui/hooks/useCart", () => ({
  useCart: () => ({
    addItem: {
      mutateAsync: mockMutateAsync,
      isPending: false,
    },
  }),
}));

describe("QuickAddButton", () => {
  const defaultProps = { productId: "p_1", variantId: "v_1" };

  beforeEach(() => {
    mockMutateAsync.mockReset();
  });

  it("renders a bag icon button in idle state", () => {
    render(<QuickAddButton {...defaultProps} />);
    expect(screen.getByRole("button", { name: "Quick add to bag" })).toBeInTheDocument();
  });

  it("is not disabled when available", () => {
    render(<QuickAddButton {...defaultProps} />);
    expect(screen.getByRole("button")).not.toBeDisabled();
  });

  it("is disabled when disabled prop is true", () => {
    render(<QuickAddButton {...defaultProps} disabled />);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("shows checkmark icon and success styling after successful add", async () => {
    const user = userEvent.setup();
    mockMutateAsync.mockResolvedValueOnce({});
    render(<QuickAddButton {...defaultProps} />);

    await user.click(screen.getByRole("button"));

    await waitFor(() =>
      expect(screen.getByRole("button")).toHaveClass("bg-sage")
    );
  });

  it("calls mutateAsync with correct productId and variantId", async () => {
    const user = userEvent.setup();
    mockMutateAsync.mockResolvedValueOnce({});
    render(<QuickAddButton productId="p_42" variantId="v_99" />);

    await user.click(screen.getByRole("button"));

    expect(mockMutateAsync).toHaveBeenCalledWith({
      productId: "p_42",
      variantId: "v_99",
      quantity: 1,
    });
  });

  it("shows error styling when mutateAsync rejects", async () => {
    const user = userEvent.setup();
    mockMutateAsync.mockRejectedValueOnce(new Error("Network error"));
    render(<QuickAddButton {...defaultProps} />);

    await user.click(screen.getByRole("button"));

    await waitFor(() =>
      expect(screen.getByRole("button")).toHaveClass("bg-merlot")
    );
  });

  it("does not call mutateAsync when disabled", async () => {
    const user = userEvent.setup();
    render(<QuickAddButton {...defaultProps} disabled />);
    await user.click(screen.getByRole("button"));
    expect(mockMutateAsync).not.toHaveBeenCalled();
  });

  it("prevents click from propagating (stops default + stopPropagation)", async () => {
    const user = userEvent.setup();
    mockMutateAsync.mockResolvedValueOnce({});
    const parentClick = vi.fn();

    render(
      <div onClick={parentClick}>
        <QuickAddButton {...defaultProps} />
      </div>
    );

    await user.click(screen.getByRole("button"));
    expect(parentClick).not.toHaveBeenCalled();
  });
});
