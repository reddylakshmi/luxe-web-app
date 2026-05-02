import * as React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ProductAccordion } from "@/ui/molecules/ProductAccordion";

const ITEMS = [
  { title: "Details", content: ["100% cotton", "Machine wash cold"] },
  { title: "Size & Fit", content: "True to size. Model is 5'9\" wearing size S." },
  { title: "Fabric & Care", content: "Machine wash cold, tumble dry low." },
];

describe("ProductAccordion", () => {
  it("renders all section titles", () => {
    render(<ProductAccordion items={ITEMS} />);
    expect(screen.getByText("Details")).toBeInTheDocument();
    expect(screen.getByText("Size & Fit")).toBeInTheDocument();
    expect(screen.getByText("Fabric & Care")).toBeInTheDocument();
  });

  it("first section is open by default", () => {
    render(<ProductAccordion items={ITEMS} />);
    expect(screen.getByText("100% cotton")).toBeInTheDocument();
    expect(screen.getByText("Machine wash cold")).toBeInTheDocument();
  });

  it("sections after the first are closed by default", () => {
    render(<ProductAccordion items={ITEMS} />);
    expect(screen.queryByText("True to size. Model is 5'9\" wearing size S.")).not.toBeInTheDocument();
  });

  it("clicking a closed section opens it", async () => {
    const user = userEvent.setup();
    render(<ProductAccordion items={ITEMS} />);

    await user.click(screen.getByRole("button", { name: /Size & Fit/i }));
    expect(screen.getByText(/True to size/)).toBeInTheDocument();
  });

  it("clicking an open section closes it", async () => {
    const user = userEvent.setup();
    render(<ProductAccordion items={ITEMS} />);

    // First section is open; click its button to close
    await user.click(screen.getByRole("button", { name: /Details/i }));
    expect(screen.queryByText("100% cotton")).not.toBeInTheDocument();
  });

  it("renders array content as a bulleted list", () => {
    render(<ProductAccordion items={[{ title: "Details", content: ["Item A", "Item B"] }]} />);
    expect(screen.getByText("Item A")).toBeInTheDocument();
    expect(screen.getByText("Item B")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("renders string content as a paragraph (not a list)", () => {
    render(<ProductAccordion items={[{ title: "Info", content: "Some text here." }]} />);
    expect(screen.getByText("Some text here.")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("sets aria-expanded correctly on open/close", async () => {
    const user = userEvent.setup();
    render(<ProductAccordion items={ITEMS} />);

    const detailsBtn = screen.getByRole("button", { name: /Details/i });
    expect(detailsBtn).toHaveAttribute("aria-expanded", "true");

    await user.click(detailsBtn);
    expect(detailsBtn).toHaveAttribute("aria-expanded", "false");
  });

  it("multiple sections can be open simultaneously", async () => {
    const user = userEvent.setup();
    render(<ProductAccordion items={ITEMS} />);

    // Open 'Size & Fit' while 'Details' is still open
    await user.click(screen.getByRole("button", { name: /Size & Fit/i }));
    expect(screen.getByText("100% cotton")).toBeInTheDocument();
    expect(screen.getByText(/True to size/)).toBeInTheDocument();
  });
});
