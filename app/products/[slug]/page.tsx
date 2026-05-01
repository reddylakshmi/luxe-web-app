import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { getProduct } from "@/adapters/commerce/CommerceApi";
import { PDPOrganism } from "@/ui/organisms/PDPOrganism";

export const revalidate = 60;

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const product = await getProduct(params.slug);
    return {
      title: `${product.title} | Luxe`,
      description: product.description
    };
  } catch {
    return { title: "Product | Luxe" };
  }
}

export default async function ProductDetailPage({ params }: Props) {
  let product;
  try {
    product = await getProduct(params.slug);
  } catch {
    notFound();
  }

  return (
    <main className="mx-auto max-w-6xl p-lg">
      <nav aria-label="Breadcrumb" className="mb-lg flex items-center gap-sm text-micro text-slate">
        <Link href="/" className="underline hover:text-obsidian">
          Home
        </Link>
        <span>/</span>
        <Link href="/products" className="underline hover:text-obsidian">
          Products
        </Link>
        <span>/</span>
        <span>{product.title}</span>
      </nav>
      <PDPOrganism product={product} />
    </main>
  );
}
