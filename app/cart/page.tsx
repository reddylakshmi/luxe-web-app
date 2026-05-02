import { CartContent } from "@/ui/organisms/CartContent";

export const dynamic = "force-dynamic";

export default function CartPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="mb-8 font-display text-display font-light tracking-tight">Your Bag</h1>
      <CartContent />
    </main>
  );
}
