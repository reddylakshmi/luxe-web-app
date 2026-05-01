import { describe, expect, it } from "vitest";

import { formatPrice } from "@/lib/formatPrice";

describe("formatPrice", () => {
  it("formats USD cents as dollars", () => {
    expect(formatPrice({ currency: "USD", amount: 9900 })).toMatch(/\$99/);
  });

  it("formats zero", () => {
    expect(formatPrice({ currency: "USD", amount: 0 })).toMatch(/\$0/);
  });

  it("formats sub-dollar amounts", () => {
    expect(formatPrice({ currency: "USD", amount: 99 })).toMatch(/0\.99/);
  });

  it("formats EUR", () => {
    const result = formatPrice({ currency: "EUR", amount: 5000 });
    expect(result).toMatch(/50/);
  });

  it("formats large amounts with correct cents", () => {
    expect(formatPrice({ currency: "USD", amount: 100099 })).toMatch(/1,000\.99|1000\.99/);
  });
});
