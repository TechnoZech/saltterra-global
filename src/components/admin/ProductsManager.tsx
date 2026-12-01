"use client";

import { ArrowDown, ArrowUp, FileCheck2, FileX2, ImageOff, Pencil, Plus, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EmptyState, StatusBadge, Toggle } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/Button";
import { apiFetch } from "@/lib/client-api";
import { PRODUCT_CATEGORIES, categoryLabel } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ProductDTO } from "@/types";

const SPEC_KEYS = [
  "naclContent",
  "purity",
  "moisture",
  "insolubles",
  "grainSize",
  "particleSizeDistribution",
  "tabletDimensions",
  "packagingWeight",
  "packagingType",
] as const;

function specCount(p: ProductDTO) {
  return SPEC_KEYS.filter((k) => p.specifications[k].trim()).length + p.specifications.other.length;
}

export function ProductsManager({ initial }: { initial: ProductDTO[] }) {
  const [products, setProducts] = useState(initial);
  const [filter, setFilter] = useState<string>("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<ProductDTO | null>(null);

  const visible = filter ? products.filter((p) => p.category === filter) : products;

  async function patch(p: ProductDTO, change: Partial<Pick<ProductDTO, "isActive" | "isFeatured">>, message: string) {
    setBusyId(p.id);
    setProducts((list) => list.map((x) => (x.id === p.id ? { ...x, ...change } : x)));
    try {
      const updated = await apiFetch<ProductDTO>(`/api/admin/products/${p.id}`, { method: "PATCH", json: change });
      setProducts((list) => list.map((x) => (x.id === p.id ? updated : x)));
      toast.success(message);
    } catch (err) {
      setProducts((list) => list.map((x) => (x.id === p.id ? p : x)));
      toast.error((err as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  async function move(p: ProductDTO, dir: -1 | 1) {
    const i = visible.findIndex((x) => x.id === p.id);
    const neighbour = visible[i + dir];
    if (!neighbour) return;
    const previous = products;
    const next = [...products];
    const a = next.findIndex((x) => x.id === p.id);
    const b = next.findIndex((x) => x.id === neighbour.id);
    [next[a], next[b]] = [next[b], next[a]];
    setProducts(next.map((x, k) => ({ ...x, sortOrder: k + 1 })));
    try {
      await apiFetch("/api/admin/products/reorder", { method: "POST", json: { ids: next.map((x) => x.id) } });
    } catch (err) {
      setProducts(previous);
      toast.error((err as Error).message);
    }
  }

  async function remove() {
    if (!toDelete) return;
    try {
      await apiFetch(`/api/admin/products/${toDelete.id}`, { method: "DELETE" });
      setProducts((list) => list.filter((x) => x.id !== toDelete.id));
      toast.success("Product deleted");
      setToDelete(null);
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  const tabs = [{ value: "", label: "All" }, ...PRODUCT_CATEGORIES.map((c) => ({ value: c.value, label: c.label }))];

  return (
    <div className="rounded-md border border-navy-900/10 bg-white">
      <div className="flex flex-col gap-3 border-b border-navy-900/8 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1" role="tablist" aria-label="Filter by category">
          {tabs.map((t) => {
            const count = t.value ? products.filter((p) => p.category === t.value).length : products.length;
            return (
              <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={filter === t.value}
                onClick={() => setFilter(t.value)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-semibold whitespace-nowrap transition-colors",
                  filter === t.value ? "bg-navy-900 text-white" : "text-navy-900 hover:bg-navy-50",
                )}
              >
                {t.label} <span className={cn("ml-1 tabular-nums", filter === t.value ? "text-white/60" : "text-muted")}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No products in this category"
          description="Add a product to show it in the public catalogue."
          action={
            <ButtonLink href="/admin/products/new" size="sm">
              <Plus className="h-4 w-4" /> Add product
            </ButtonLink>
          }
        />
      ) : (
        <ul className="divide-y divide-navy-900/8">
          {visible.map((p, i) => {
            const specs = specCount(p);
            const busy = busyId === p.id;
            return (
              <li key={p.id} className={cn("flex flex-col gap-4 px-4 py-4 sm:px-5 lg:flex-row lg:items-center", !p.isActive && "bg-salt/60")}>
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="flex shrink-0 flex-col">
                    <button
                      type="button"
                      onClick={() => void move(p, -1)}
                      disabled={i === 0}
                      className="rounded p-1.5 text-muted hover:bg-navy-50 hover:text-navy-900 disabled:opacity-25"
                      aria-label={`Move ${p.name} up`}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void move(p, 1)}
                      disabled={i === visible.length - 1}
                      className="rounded p-1.5 text-muted hover:bg-navy-50 hover:text-navy-900 disabled:opacity-25"
                      aria-label={`Move ${p.name} down`}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded bg-mist">
                    {p.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-muted/60">
                        <ImageOff className="h-5 w-5" aria-hidden />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/admin/products/${p.id}`} className="font-semibold text-navy-900 hover:underline">
                        {p.name}
                      </Link>
                      {p.isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-2 py-0.5 text-[11px] font-semibold text-gold-700">
                          <Star className="h-3 w-3 fill-current" aria-hidden /> Featured
                        </span>
                      )}
                      <StatusBadge status={p.isActive ? "Active" : "Inactive"} />
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {categoryLabel(p.category)} · /products/{p.slug}
                    </p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span className={specs ? "text-emerald-700" : "text-muted"}>
                        {specs ? `${specs} specification${specs === 1 ? "" : "s"}` : "No specifications yet"}
                      </span>
                      <span className={cn("inline-flex items-center gap-1", p.specificationSheet ? "text-emerald-700" : "text-muted")}>
                        {p.specificationSheet ? <FileCheck2 className="h-3.5 w-3.5" aria-hidden /> : <FileX2 className="h-3.5 w-3.5" aria-hidden />}
                        {p.specificationSheet ? "Spec sheet uploaded" : "No spec sheet"}
                      </span>
                      <span className="text-muted">
                        {p.images.length} image{p.images.length === 1 ? "" : "s"}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pl-11 lg:pl-0">
                  <Toggle checked={p.isActive} disabled={busy} onChange={(v) => void patch(p, { isActive: v }, v ? "Product activated" : "Product hidden from website")} label="Active" />
                  <Toggle checked={p.isFeatured} disabled={busy} onChange={(v) => void patch(p, { isFeatured: v }, v ? "Marked as featured" : "Removed from featured")} label="Featured" />
                  <div className="flex gap-1">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[3px] border border-navy-900/15 px-3 text-[13px] font-semibold text-navy-900 hover:bg-navy-50"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setToDelete(p)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-[3px] text-red-700 hover:bg-red-50"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this product?"
        message={
          <>
            <strong>{toDelete?.name}</strong> will be removed from the website along with its images and specification sheet. This cannot be undone.
            Consider deactivating it instead if you may need it again.
          </>
        }
        onConfirm={remove}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
