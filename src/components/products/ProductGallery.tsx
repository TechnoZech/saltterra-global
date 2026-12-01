"use client";

import Image from "next/image";
import { useState } from "react";
import { ProductImage } from "@/components/products/ProductImage";
import { cn } from "@/lib/utils";
import type { ProductDTO } from "@/types";

export function ProductGallery({ product }: { product: Pick<ProductDTO, "name" | "category" | "images"> }) {
  const [index, setIndex] = useState(0);
  const images = product.images;

  if (images.length <= 1) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden bg-navy-900">
        <ProductImage product={product} sizes="(min-width: 1024px) 50vw, 100vw" priority />
      </div>
    );
  }

  const current = images[Math.min(index, images.length - 1)];
  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden bg-mist">
        <Image
          key={current.url}
          src={current.url}
          alt={current.alt || product.name}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="animate-fade-in object-cover"
        />
      </div>
      <ul className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5" aria-label="Product images">
        {images.map((img, i) => (
          <li key={img.url}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1} of ${images.length}`}
              aria-current={i === index}
              className={cn(
                "relative block aspect-square w-full overflow-hidden border-2 transition-colors",
                i === index ? "border-gold-500" : "border-transparent opacity-75 hover:opacity-100",
              )}
            >
              <Image src={img.url} alt="" fill sizes="120px" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
