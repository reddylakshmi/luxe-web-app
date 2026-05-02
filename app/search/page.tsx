import { Suspense } from "react";
import Link from "next/link";
import { searchProducts, getProductList } from "@/adapters/commerce/CommerceApi";
import { ProductGrid } from "@/ui/molecules/ProductGrid";
import { ProductGridSkeleton } from "@/ui/organisms/ProductGridSkeleton";

export const dynamic = "force-dynamic";

type PageProps = { searchParams: { q?: string; page?: string } };

// ── Category browse data ──────────────────────────────────────────────────────

const BROWSE_CATEGORIES = [
  { label: "Women", href: "/products?category=women", gradient: "from-rose-50 to-pink-100" },
  { label: "Men", href: "/products?category=men", gradient: "from-sky-50 to-blue-100" },
  { label: "Kids", href: "/products?category=kids", gradient: "from-green-50 to-emerald-100" },
  { label: "New Arrivals", href: "/products?category=new-arrivals", gradient: "from-amber-50 to-yellow-100" },
  { label: "Sale", href: "/products?category=sale", gradient: "from-red-50 to-orange-100" },
  { label: "Tops & Tees", href: "/products?category=women-tops", gradient: "from-purple-50 to-violet-100" },
];

// ── No-results view ───────────────────────────────────────────────────────────

async function PopularRightNow() {
  const data = await getProductList({ page: 1, pageSize: 4 }).catch(() => ({ items: [] as any[] }));
  if (!data.items.length) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-4 font-display text-xl font-light tracking-tight text-obsidian">
        Popular Right Now
      </h2>
      <ProductGrid products={data.items} />
    </section>
  );
}

function NoResultsIcon() {
  return (
    <svg
      className="mx-auto h-16 w-16 text-slate/40"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1}
    >
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 8.5l5 5M13.5 8.5l-5 5" />
    </svg>
  );
}

async function NoResultsView({ query }: { query: string }) {
  return (
    <div className="py-10">
      <div className="text-center">
        <NoResultsIcon />
        <p className="mt-4 font-display text-2xl font-light tracking-tight text-obsidian">
          No results for &ldquo;{query}&rdquo;
        </p>
        <p className="mt-2 text-ui text-slate">
          Try checking your spelling or use more general terms.
        </p>
      </div>

      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl font-light tracking-tight text-obsidian">
          Browse by Category
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {BROWSE_CATEGORIES.map((cat) => (
            <Link
              key={cat.href}
              href={cat.href as any}
              className={`rounded-xl bg-gradient-to-br ${cat.gradient} p-5 text-center transition-transform hover:scale-105 border border-white/60`}
            >
              <span className="text-ui font-medium text-obsidian">{cat.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <PopularRightNow />
    </div>
  );
}

// ── Search results ────────────────────────────────────────────────────────────

async function SearchResults({ query, page }: { query: string; page: number }) {
  if (!query.trim()) {
    return <p className="text-ui text-slate">Enter a search term above.</p>;
  }

  const results = await searchProducts(query, page, 24);

  if (results.totalItems === 0) {
    return <NoResultsView query={query} />;
  }

  return (
    <>
      <p className="mb-6 text-micro text-slate">{results.totalItems} results</p>
      <ProductGrid products={results.items} />
    </>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SearchPage({ searchParams }: PageProps) {
  const query = searchParams.q ?? "";
  const page = Math.max(1, Number(searchParams.page ?? 1));

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="mb-2 font-display text-display font-light tracking-tight">
        {query ? <>Search results for &ldquo;{query}&rdquo;</> : "Search"}
      </h1>

      <Suspense fallback={<ProductGridSkeleton />}>
        <SearchResults query={query} page={page} />
      </Suspense>
    </main>
  );
}
