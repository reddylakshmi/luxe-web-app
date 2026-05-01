import Image from "next/image";

import type { ProductImage as ProductImageType } from "@/entities/product";

export function ProductImage({ image, priority }: { image: ProductImageType; priority?: boolean }) {
  return (
    <Image
      src={image.url}
      alt={image.alt}
      width={image.width}
      height={image.height}
      priority={priority}
      className="h-auto w-full bg-ash object-cover"
    />
  );
}
