"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { ProductCard } from "@/components/products/ProductCard";
import { PRODUCT_CATEGORIES, type ProductCategory } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ProductDTO } from "@/types";

type Filter = "all" | ProductCategory;

export function ProductCatalog({ products }: { products: ProductDTO[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const raw = params.get("category");
  const active: Filter = PRODUCT_CATEGORIES.some((c) => c.value === raw) ? (raw as ProductCategory) : "all";

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: products.length };
    for (const p of products) map[p.category] = (map[p.category] ?? 0) + 1;
    return map;
  }, [products]);

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "All Products" },
    ...PRODUCT_CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
  ];

  const select = (value: Filter) => {
    const next = new URLSearchParams(params.toString());
    if (value === "all") next.delete("category");
    else next.set("category", value);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const visibleCategories = PRODUCT_CATEGORIES.filter((c) => active === "all" || c.value === active);

  return (
    <div>
      <div className="sticky top-[72px] z-30 -mx-5 border-b border-navy-900/10 bg-salt/95 px-5 backdrop-blur-md sm:mx-0 sm:px-0 lg:top-20">
        <div
          role="tablist"
          aria-label="Filter products by category"
          className="no-scrollbar flex gap-2 overflow-x-auto py-3 sm:gap-1"
        >
          {filters.map((f) => {
            const selected = active === f.value;
            return (
              <button
                key={f.value}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => select(f.value)}
                className={cn(
                  "relative inline-flex shrink-0 items-center gap-2 rounded-[3px] border px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors",
                  selected
                    ? "border-navy-900 bg-navy-900 text-white"
                    : "border-navy-900/15 bg-white text-navy-900 hover:border-navy-900/40",
                )}
              >
                {f.label}
                <span className={cn("text-xs tabular-nums", selected ? "text-gold-300" : "text-muted")}>
                  {counts[f.value] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-16 pt-10 sm:pt-12"
        >
          {visibleCategories.map((cat) => {
            const items = products.filter((p) => p.category === cat.value);
            if (items.length === 0) return null;
            return (
              <section key={cat.value} aria-labelledby={`cat-${cat.value}`}>
                <div className="flex flex-col gap-2 border-b border-navy-900/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 id={`cat-${cat.value}`} className="text-2xl font-bold text-navy-900 sm:text-3xl">
                      {cat.label}
                    </h2>
                    <p className="mt-1.5 text-[15px] text-muted">{cat.description}</p>
                  </div>
                  <p className="text-sm text-muted">
                    {items.length} {items.length === 1 ? "product" : "products"}
                  </p>
                </div>
                <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((p) => (
                    <li key={p.id}>
                      <ProductCard product={p} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          {visibleCategories.every((c) => !products.some((p) => p.category === c.value)) && (
            <p className="py-16 text-center text-muted">No products are listed in this category yet.</p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
