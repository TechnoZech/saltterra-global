import Image from "next/image";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ProductDTO } from "@/types";

/**
 * Product photo, or the category's representative photo when no product images have been
 * uploaded yet. Representative images are labelled so they are never mistaken for the product.
 */
export function ProductImage({
  product,
  sizes,
  className,
  priority = false,
  showLabel = true,
}: {
  product: Pick<ProductDTO, "name" | "category" | "images">;
  sizes: string;
  className?: string;
  priority?: boolean;
  showLabel?: boolean;
}) {
  const own = product.images[0];
  const category = PRODUCT_CATEGORIES.find((c) => c.value === product.category);
  const src = own?.url || category?.image || "/images/salt-crystals.jpg";
  const representative = !own;
  return (
    <>
      <Image
        src={src}
        alt={own?.alt || (representative ? `${category?.label ?? "Salt"} — representative image` : product.name)}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", representative && product.category !== "edible" && "duotone", className)}
      />
      {representative && showLabel && (
        <span className="absolute bottom-3 left-3 rounded-[2px] bg-navy-950/70 px-2 py-0.5 text-[11px] font-medium text-white/85 backdrop-blur-sm">
          Representative image
        </span>
      )}
    </>
  );
}
