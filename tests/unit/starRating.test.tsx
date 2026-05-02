import * as React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import { StarRating } from "@/ui/atoms/StarRating";

describe("StarRating", () => {
  it("renders 5 star elements", () => {
    const { container } = render(<StarRating rating={3} />);
    // Each star is a <span> wrapping the SVGs
    const stars = container.querySelectorAll("span.relative.inline-block");
    expect(stars).toHaveLength(5);
  });

  it("displays the review count in parentheses", () => {
    render(<StarRating rating={4.5} count={128} />);
    expect(screen.getByText("(128)")).toBeInTheDocument();
  });

  it("hides count when showCount=false", () => {
    render(<StarRating rating={4.5} count={128} showCount={false} />);
    expect(screen.queryByText("(128)")).not.toBeInTheDocument();
  });

  it("does not render count text when count is undefined", () => {
    const { container } = render(<StarRating rating={3} />);
    // No parenthesised text at all
    expect(container.textContent).toBe("");
  });

  it("uses text-micro class for size='sm'", () => {
    const { container } = render(<StarRating rating={4} count={10} size="sm" />);
    const countEl = container.querySelector("span.text-slate");
    expect(countEl).toHaveClass("text-micro");
  });

  it("uses text-ui class for size='md' (default)", () => {
    const { container } = render(<StarRating rating={4} count={10} size="md" />);
    const countEl = container.querySelector("span.text-slate");
    expect(countEl).toHaveClass("text-ui");
  });

  it("full 5-star rating fills all stars to 100%", () => {
    const { container } = render(<StarRating rating={5} />);
    const fillSpans = container.querySelectorAll("span.absolute.overflow-hidden");
    fillSpans.forEach((span) => {
      expect((span as HTMLElement).style.width).toBe("100%");
    });
  });

  it("zero rating fills no stars", () => {
    const { container } = render(<StarRating rating={0} />);
    const fillSpans = container.querySelectorAll("span.absolute.overflow-hidden");
    fillSpans.forEach((span) => {
      expect((span as HTMLElement).style.width).toBe("0%");
    });
  });

  it("partial rating (3.5) fills the 4th star to 50%", () => {
    const { container } = render(<StarRating rating={3.5} />);
    const fillSpans = Array.from(
      container.querySelectorAll("span.absolute.overflow-hidden")
    ) as HTMLElement[];
    // stars 1–3: 100%, star 4: 50%, star 5: 0%
    expect(fillSpans[3]!.style.width).toBe("50%");
    expect(fillSpans[4]!.style.width).toBe("0%");
  });
});
