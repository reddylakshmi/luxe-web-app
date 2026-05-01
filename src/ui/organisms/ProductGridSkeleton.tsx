export function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-md md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="rounded-lg border border-ash bg-warmWhite p-4">
          <div className="aspect-square w-full rounded-xl bg-ash" />
          <div className="mt-2 h-4 w-3/4 rounded bg-ash" />
          <div className="mt-1 h-4 w-1/3 rounded bg-ash" />
        </div>
      ))}
    </div>
  );
}
