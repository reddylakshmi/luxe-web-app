import { Suspense } from "react";
import Link from "next/link";

import { ProductListSearchParamsSchema, getProductList } from "@/adapters/commerce/CommerceApi";
import { ProductGrid } from "@/ui/molecules/ProductGrid";
import { PLPOrganism } from "@/ui/organisms/PLPOrganism";
import { ProductGridSkeleton } from "@/ui/organisms/ProductGridSkeleton";
import { Pagination } from "@/ui/organisms/Pagination";

export const revalidate = 60;

const CATEGORY_META: Record<string, { name: string; parent?: string; parentHref?: string }> = {
  women:           { name: "Women" },
  "women-tops":    { name: "Tops",      parent: "Women", parentHref: "/products?category=women" },
  "women-bottoms": { name: "Bottoms",   parent: "Women", parentHref: "/products?category=women" },
  "women-dresses": { name: "Dresses",   parent: "Women", parentHref: "/products?category=women" },
  "women-outerwear":{ name: "Outerwear",parent: "Women", parentHref: "/products?category=women" },
  men:             { name: "Men" },
  "men-tops":      { name: "Tops",      parent: "Men", parentHref: "/products?category=men" },
  "men-bottoms":   { name: "Bottoms",   parent: "Men", parentHref: "/products?category=men" },
  "men-outerwear": { name: "Outerwear", parent: "Men", parentHref: "/products?category=men" },
  kids:            { name: "Kids" },
  "kids-boys":     { name: "Boys",  parent: "Kids", parentHref: "/products?category=kids" },
  "kids-girls":    { name: "Girls", parent: "Kids", parentHref: "/products?category=kids" },
  "kids-baby":     { name: "Baby",  parent: "Kids", parentHref: "/products?category=kids" },
  "new-arrivals":  { name: "New Arrivals" },
  sale:            { name: "Sale" },
};

type PageProps = { searchParams: Record<string, string | string[] | undefined> };

async function ProductGridRsc({ searchParams }: PageProps) {
  const parsed = ProductListSearchParamsSchema.safeParse(searchParams);
  const sp = parsed.success ? parsed.data : {};
  const page = sp.page ?? 1;
  const pageSize = sp.pageSize ?? 24;

  const data = await getProductList({
    category: sp.category,
    size: sp.size,
    color: sp.color,
    priceMin: sp.priceMin,
    priceMax: sp.priceMax,
    page,
    pageSize,
  });

  return (
    <section>
      <p className="mb-4 text-micro text-slate">{data.totalItems} items</p>
      <ProductGrid products={data.items} />
      <div className="mt-lg">
        <Pagination page={data.page} pageSize={data.pageSize} totalItems={data.totalItems} />
      </div>
    </section>
  );
}

export default function ProductsPage(props: PageProps) {
  const category =
    typeof props.searchParams?.category === "string" ? props.searchParams.category : undefined;
  const meta = category ? CATEGORY_META[category] : null;
  const title = meta?.name ?? "All Products";

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      {/* Breadcrumb */}
      <nav className="mb-2 flex items-center gap-1.5 text-micro text-slate" aria-label="Breadcrumb">
        <Link href={"/" as any} className="hover:text-obsidian">Home</Link>
        {meta?.parent && (
          <>
            <span>/</span>
            <Link href={meta.parentHref as any} className="hover:text-obsidian">{meta.parent}</Link>
          </>
        )}
        {(meta || category) && <span>/</span>}
        <span className="text-obsidian">{title}</span>
      </nav>

      <h1 className="mb-8 font-display text-display font-light tracking-tight">{title}</h1>

      <PLPOrganism>
        <Suspense fallback={<ProductGridSkeleton />}>
            <ProductGridRsc {...props} />
        </Suspense>
      </PLPOrganism>
    </main>
  );
}
