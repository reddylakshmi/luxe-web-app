import Link from "next/link";

export function Pagination({
  page,
  pageSize,
  totalItems
}: {
  page: number;
  pageSize: number;
  totalItems: number;
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const prev = Math.max(1, page - 1);
  const next = Math.min(totalPages, page + 1);
  const canPrev = page > 1;
  const canNext = page < totalPages;

  // Pagination over infinite scroll:
  // - preserves SEO, stable cache keys, and predictable ISR/edge caching.
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between">
      <Link
        prefetch
        aria-disabled={!canPrev}
        className={`text-ui underline ${canPrev ? "" : "pointer-events-none opacity-50"}`}
        href={`/products?page=${prev}&pageSize=${pageSize}`}
      >
        Previous
      </Link>
      <span className="text-ui text-slate">
        Page {page} of {totalPages}
      </span>
      <Link
        prefetch
        aria-disabled={!canNext}
        className={`text-ui underline ${canNext ? "" : "pointer-events-none opacity-50"}`}
        href={`/products?page=${next}&pageSize=${pageSize}`}
      >
        Next
      </Link>
    </nav>
  );
}
