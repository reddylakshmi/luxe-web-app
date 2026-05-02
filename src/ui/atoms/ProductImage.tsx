import type { ProductImage as ProductImageType } from "@/entities/product";

export function ProductImage({ image, priority }: { image: ProductImageType; priority?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.url}
      alt={image.alt}
      width={image.width}
      height={image.height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className="w-full h-auto block"
    />
  );
}
