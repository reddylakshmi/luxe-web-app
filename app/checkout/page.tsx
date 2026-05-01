import { CheckoutOrganism } from "@/ui/organisms/CheckoutOrganism";

export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  return (
    <main className="mx-auto max-w-6xl p-lg">
      <h1 className="mb-lg text-lg font-semibold">Checkout</h1>
      <CheckoutOrganism />
    </main>
  );
}
