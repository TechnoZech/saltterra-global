import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ProductImage } from "@/components/products/ProductImage";
import { categoryLabel } from "@/lib/constants";
import type { ProductDTO } from "@/types";

export function ProductCard({ product }: { product: ProductDTO }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col border border-navy-900/10 bg-white transition-shadow duration-300 hover:shadow-[0_24px_50px_-30px_rgba(16,44,70,0.5)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-navy-900">
        <ProductImage
          product={product}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold tracking-[0.16em] text-gold-600 uppercase">{categoryLabel(product.category)}</p>
        <h3 className="mt-2 text-xl font-bold text-navy-900">{product.name}</h3>
        <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{product.shortDescription}</p>
        {product.features.length > 0 && (
          <ul className="mt-5 mb-6 flex flex-wrap gap-2">
            {product.features.slice(0, 3).map((f) => (
              <li key={f} className="rounded-[2px] bg-mist px-2.5 py-1 text-[13px] text-navy-900">
                {f}
              </li>
            ))}
          </ul>
        )}
        <span className="mt-auto flex items-center justify-between border-t border-navy-900/8 pt-4 text-[15px] font-semibold text-navy-900">
          View details
          <ArrowUpRight className="h-4 w-4 text-gold-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}
