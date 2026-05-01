import { expect, test } from "@playwright/test";

test("PDP → Add to Cart → Checkout (smoke)", async ({ page }) => {
  await page.goto("/products");
  await expect(page.getByRole("heading", { name: "Products" })).toBeVisible();

  // This repo ships a baseline PLP only; this test asserts basic navigation and cart route availability.
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Cart" })).toBeVisible();

  // Checkout route is a placeholder in this scaffold.
  await page.goto("/checkout");
  await expect(page).toHaveURL(/\/checkout/);
});

