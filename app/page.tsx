import Link from "next/link";
import { getProductList } from "@/adapters/commerce/CommerceApi";
import { ProductCard } from "@/ui/molecules/ProductCard";

export const revalidate = 60;

const CATEGORIES = [
  {
    label: "Women",
    href: "/products?category=women",
    img: "https://placehold.co/600x800/f5e6e0/5c3d2e.png?text=Women",
  },
  {
    label: "Men",
    href: "/products?category=men",
    img: "https://placehold.co/600x800/c4d5e8/1a2a4a.png?text=Men",
  },
  {
    label: "Kids",
    href: "/products?category=kids",
    img: "https://placehold.co/600x800/d4e8c4/1a4a1a.png?text=Kids",
  },
];

export default async function HomePage() {
  const newArrivals = await getProductList({
    category: "new-arrivals",
    page: 1,
    pageSize: 4,
  });

  return (
    <main>
      {/* Hero */}
      <section className="bg-goldMist px-6 py-24 text-center">
        <h1 className="font-display text-display font-light tracking-[0.06em]">
          New Season, New Looks
        </h1>
        <p className="mt-3 text-body text-slate">Refined style for every moment.</p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            href={"/products?category=new-arrivals" as any}
            className="rounded-md bg-obsidian px-8 py-3 text-ui font-medium text-bone transition-colors hover:bg-obsidian/90"
          >
            Shop New Arrivals
          </Link>
          <Link
            href={"/products?category=sale" as any}
            className="rounded-md border border-obsidian px-8 py-3 text-ui font-medium text-obsidian transition-colors hover:bg-ash"
          >
            Shop Sale
          </Link>
        </div>
      </section>

      {/* Category cards */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="mb-10 text-center font-display text-title font-light tracking-wide">
          Shop By Category
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.label}
              href={cat.href as any}
              className="group relative block aspect-[3/4] overflow-hidden rounded-2xl"
            >
              <img
                src={cat.img}
                alt={cat.label}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-end bg-obsidian/20 p-6">
                <div>
                  <h3 className="font-display text-title font-light text-bone">{cat.label}</h3>
                  <span className="mt-1 block text-ui text-bone/80">Shop Now →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      {newArrivals.items.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-20">
          <div className="mb-8 flex items-baseline justify-between">
            <h2 className="font-display text-title font-light tracking-wide">New Arrivals</h2>
            <Link
              href={"/products?category=new-arrivals" as any}
              className="text-ui text-slate underline hover:text-obsidian"
            >
              View all
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {newArrivals.items.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
