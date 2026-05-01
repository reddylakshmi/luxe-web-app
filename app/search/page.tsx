import { Suspense } from "react";
import { searchProducts } from "@/adapters/commerce/CommerceApi";
import { ProductGrid } from "@/ui/molecules/ProductGrid";
import { ProductGridSkeleton } from "@/ui/organisms/ProductGridSkeleton";

export const dynamic = "force-dynamic";

type PageProps = { searchParams: { q?: string; page?: string } };

async function SearchResults({ query, page }: { query: string; page: number }) {
  if (!query.trim()) {
    return <p className="text-ui text-slate">Enter a search term above.</p>;
  }

  const results = await searchProducts(query, page, 24);

  if (results.totalItems === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-body text-slate">
          No results for &ldquo;<span className="font-medium text-obsidian">{query}</span>&rdquo;
        </p>
        <p className="mt-2 text-ui text-slate">Try a different search term or browse by category.</p>
      </div>
    );
  }

  return (
    <>
      <p className="mb-6 text-micro text-slate">{results.totalItems} results</p>
      <ProductGrid products={results.items} />
    </>
  );
}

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
