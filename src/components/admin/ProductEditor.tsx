"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ExternalLink, Plus, Save, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { AttachedFile, ImageList, UploadDropzone, discardUpload } from "@/components/admin/FileUpload";
import { adminInputCls, applyServerErrors } from "@/components/admin/form-utils";
import { ListEditor } from "@/components/admin/ListEditor";
import { Card, Toggle } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import { apiFetch } from "@/lib/client-api";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { cn, slugify } from "@/lib/utils";
import { productSchema, type ProductInput } from "@/lib/validation/admin";
import type { FileRef, ProductDTO } from "@/types";

const SPEC_FIELDS: { key: Exclude<keyof ProductInput["specifications"], "other">; label: string; placeholder: string }[] = [
  { key: "naclContent", label: "NaCl content", placeholder: "" },
  { key: "purity", label: "Purity", placeholder: "" },
  { key: "moisture", label: "Moisture", placeholder: "" },
  { key: "insolubles", label: "Insolubles", placeholder: "" },
  { key: "grainSize", label: "Grain size", placeholder: "" },
  { key: "particleSizeDistribution", label: "Particle size distribution", placeholder: "" },
  { key: "tabletDimensions", label: "Tablet dimensions", placeholder: "Tablet salt only" },
  { key: "packagingWeight", label: "Packaging weight", placeholder: "" },
  { key: "packagingType", label: "Packaging type", placeholder: "" },
];

const PACKAGING_SUGGESTIONS = ["PP woven bags", "HDPE bags", "Jumbo bags (FIBC)", "Consumer packs", "Loose bulk"];

function toInput(p: ProductDTO | null, nextSortOrder: number): ProductInput {
  if (!p) {
    return {
      name: "",
      slug: "",
      category: "edible",
      shortDescription: "",
      description: "",
      features: [],
      applications: [],
      specifications: {
        naclContent: "",
        purity: "",
        moisture: "",
        insolubles: "",
        grainSize: "",
        particleSizeDistribution: "",
        tabletDimensions: "",
        packagingWeight: "",
        packagingType: "",
        other: [],
      },
      packagingOptions: [],
      availableQuantities: "",
      images: [],
      specificationSheet: null,
      isActive: true,
      isFeatured: false,
      sortOrder: nextSortOrder,
    };
  }
  return {
    name: p.name,
    slug: p.slug,
    category: p.category,
    shortDescription: p.shortDescription,
    description: p.description,
    features: p.features,
    applications: p.applications,
    specifications: p.specifications,
    packagingOptions: p.packagingOptions,
    availableQuantities: p.availableQuantities,
    images: p.images,
    specificationSheet: p.specificationSheet,
    isActive: p.isActive,
    isFeatured: p.isFeatured,
    sortOrder: p.sortOrder,
  };
}

export function ProductEditor({ product, nextSortOrder = 0 }: { product: ProductDTO | null; nextSortOrder?: number }) {
  const router = useRouter();
  const isNew = !product;
  const [saved, setSaved] = useState(product);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  /** Files uploaded in this editing session that are not yet referenced by a saved record. */
  const pendingUploads = useRef(new Set<string>());

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    setError,
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: toInput(product, nextSortOrder),
    mode: "onTouched",
  });

  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const name = watch("name");
  useEffect(() => {
    if (!slugTouched) setValue("slug", slugify(name), { shouldValidate: false });
  }, [name, slugTouched, setValue]);

  const trackUpload = (ref: FileRef) => {
    pendingUploads.current.add(ref.key);
    return ref;
  };
  const releaseIfPending = (ref: FileRef | null | undefined) => {
    if (ref && pendingUploads.current.delete(ref.key)) void discardUpload(ref.key);
  };

  async function onSubmit(values: ProductInput) {
    try {
      const result = isNew
        ? await apiFetch<ProductDTO>("/api/admin/products", { method: "POST", json: values })
        : await apiFetch<ProductDTO>(`/api/admin/products/${product.id}`, { method: "PATCH", json: values });
      pendingUploads.current.clear();
      setSaved(result);
      reset(toInput(result, nextSortOrder));
      toast.success(isNew ? "Product created" : "Product saved");
      if (isNew) router.replace(`/admin/products/${result.id}`);
      router.refresh();
    } catch (err) {
      applyServerErrors(err, setError);
    }
  }

  function cancel() {
    for (const key of pendingUploads.current) void discardUpload(key);
    pendingUploads.current.clear();
    router.push("/admin/products");
  }

  async function remove() {
    if (!saved) return;
    try {
      await apiFetch(`/api/admin/products/${saved.id}`, { method: "DELETE" });
      toast.success("Product deleted");
      reset(toInput(saved, nextSortOrder));
      router.replace("/admin/products");
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  const category = watch("category");

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="pb-24">
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy-700 hover:text-navy-950">
            <ArrowLeft className="h-3.5 w-3.5" /> All products
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-navy-900 sm:text-[1.75rem]">{isNew ? "Add product" : saved?.name}</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted">
            Only enter verified information. Empty specification fields are hidden on the website and buyers are invited to contact you instead.
          </p>
        </div>
        {saved && (
          <a
            href={`/products/${saved.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-950"
          >
            View on website <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <Card title="Product details">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Product name" htmlFor="p-name" required error={errors.name?.message}>
                <Input id="p-name" {...register("name")} invalid={!!errors.name} maxLength={120} />
              </Field>
              <Field label="Category" htmlFor="p-category" required error={errors.category?.message}>
                <Select id="p-category" {...register("category")} defaultValue={product?.category ?? "edible"} invalid={!!errors.category}>
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                label="URL slug"
                htmlFor="p-slug"
                required
                error={errors.slug?.message}
                hint="Used in the product page address. Changing it breaks existing links."
                className="sm:col-span-2"
              >
                <div className="flex items-stretch">
                  <span className="hidden items-center rounded-l-[3px] border border-r-0 border-navy-900/15 bg-mist px-3 text-sm text-muted sm:flex">/products/</span>
                  <Input
                    id="p-slug"
                    {...register("slug", { onChange: () => setSlugTouched(true) })}
                    invalid={!!errors.slug}
                    maxLength={80}
                    className="sm:rounded-l-none"
                  />
                </div>
              </Field>
              <Field label="Short description" htmlFor="p-short" error={errors.shortDescription?.message} hint="Shown on product cards. One sentence works best." className="sm:col-span-2">
                <Textarea id="p-short" rows={2} {...register("shortDescription")} invalid={!!errors.shortDescription} maxLength={300} />
              </Field>
              <Field label="Full description" htmlFor="p-desc" error={errors.description?.message} className="sm:col-span-2">
                <Textarea id="p-desc" rows={5} {...register("description")} invalid={!!errors.description} maxLength={5000} />
              </Field>
            </div>
          </Card>

          <Card title="Images" description="The first image is used as the cover on cards and the product page.">
            <Controller
              control={control}
              name="images"
              render={({ field }) => (
                <>
                  <ImageList images={field.value} onChange={field.onChange} onRemove={releaseIfPending} />
                  {field.value.length < 12 && (
                    <UploadDropzone
                      kind="product-image"
                      multiple
                      label="Upload product photos"
                      onUploaded={(ref) => {
                        trackUpload(ref);
                        setValue("images", [...getValues("images"), { ...ref, alt: getValues("name") }], { shouldDirty: true });
                      }}
                    />
                  )}
                </>
              )}
            />
          </Card>

          <Card title="Features and applications">
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <p className="mb-2 text-[13px] font-semibold text-navy-900">Features</p>
                <Controller control={control} name="features" render={({ field }) => <ListEditor value={field.value} onChange={field.onChange} placeholder="Add a feature" />} />
              </div>
              <div>
                <p className="mb-2 text-[13px] font-semibold text-navy-900">Applications</p>
                <Controller control={control} name="applications" render={({ field }) => <ListEditor value={field.value} onChange={field.onChange} placeholder="Add an application" />} />
              </div>
            </div>
          </Card>

          <Card
            title="Technical specifications"
            description="Enter values exactly as they appear on the verified specification sheet. Leave a field blank if it does not apply."
          >
            <div className="grid gap-5 sm:grid-cols-2">
              {SPEC_FIELDS.filter((f) => f.key !== "tabletDimensions" || category === "tablet" || watch("specifications.tabletDimensions")).map((f) => (
                <Field key={f.key} label={f.label} htmlFor={`spec-${f.key}`} error={errors.specifications?.[f.key]?.message}>
                  <Input id={`spec-${f.key}`} {...register(`specifications.${f.key}`)} placeholder={f.placeholder} maxLength={300} invalid={!!errors.specifications?.[f.key]} />
                </Field>
              ))}
            </div>
            <div className="mt-6 border-t border-navy-900/8 pt-5">
              <p className="text-[13px] font-semibold text-navy-900">Other technical details</p>
              <p className="text-xs text-muted">Add any additional parameters, such as calcium, magnesium, sulphate or iodine content.</p>
              <Controller
                control={control}
                name="specifications.other"
                render={({ field }) => (
                  <div className="mt-3 space-y-2">
                    {field.value.map((row, i) => (
                      <div key={i} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[14rem_1fr_auto]">
                        <input
                          value={row.label}
                          onChange={(e) => field.onChange(field.value.map((r, k) => (k === i ? { ...r, label: e.target.value } : r)))}
                          placeholder="Parameter"
                          aria-label={`Parameter ${i + 1}`}
                          maxLength={80}
                          className={cn(adminInputCls, errors.specifications?.other?.[i]?.label && "border-red-600/70")}
                        />
                        <input
                          value={row.value}
                          onChange={(e) => field.onChange(field.value.map((r, k) => (k === i ? { ...r, value: e.target.value } : r)))}
                          placeholder="Value"
                          aria-label={`Value ${i + 1}`}
                          maxLength={300}
                          className={cn(adminInputCls, "col-span-1 row-start-2 sm:row-start-auto", errors.specifications?.other?.[i]?.value && "border-red-600/70")}
                        />
                        <button
                          type="button"
                          onClick={() => field.onChange(field.value.filter((_, k) => k !== i))}
                          className="row-start-1 inline-flex h-10 w-10 items-center justify-center rounded text-red-700 hover:bg-red-50 sm:row-start-auto"
                          aria-label={`Remove parameter ${i + 1}`}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    {errors.specifications?.other && <p className="text-[13px] text-red-700">Each row needs both a parameter and a value.</p>}
                    {field.value.length < 30 && (
                      <Button variant="outline" size="sm" onClick={() => field.onChange([...field.value, { label: "", value: "" }])}>
                        <Plus className="h-4 w-4" /> Add parameter
                      </Button>
                    )}
                  </div>
                )}
              />
            </div>
          </Card>

          <Card title="Packaging and quantities">
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <p className="mb-2 text-[13px] font-semibold text-navy-900">Packaging options</p>
                <Controller
                  control={control}
                  name="packagingOptions"
                  render={({ field }) => <ListEditor value={field.value} onChange={field.onChange} placeholder="e.g. 50 kg PP woven bags" suggestions={PACKAGING_SUGGESTIONS} />}
                />
              </div>
              <Field label="Available quantities" htmlFor="p-qty" error={errors.availableQuantities?.message} hint="Describe supply volumes you can confirm, e.g. per container or per month.">
                <Textarea id="p-qty" rows={4} {...register("availableQuantities")} maxLength={500} />
              </Field>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Visibility">
            <div className="space-y-4">
              <Controller
                control={control}
                name="isActive"
                render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label="Active" description="Visible in the public catalogue and enquiry forms." />}
              />
              <Controller
                control={control}
                name="isFeatured"
                render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label="Featured" description="Highlighted in the navigation and catalogue." />}
              />
            </div>
          </Card>

          <Card title="Specification sheet" description="PDF only. The download button appears on the website once a sheet is uploaded.">
            <Controller
              control={control}
              name="specificationSheet"
              render={({ field }) => (
                <div className="space-y-3">
                  {field.value && (
                    <AttachedFile
                      file={field.value}
                      onRemove={() => {
                        releaseIfPending(field.value);
                        field.onChange(null);
                      }}
                    />
                  )}
                  <UploadDropzone
                    kind="spec-sheet"
                    compact
                    label={field.value ? "Replace specification sheet" : "Upload specification sheet"}
                    onUploaded={(ref) => {
                      releaseIfPending(field.value);
                      field.onChange(trackUpload(ref));
                    }}
                  />
                  {saved?.specificationSheet && field.value?.key !== saved.specificationSheet.key && (
                    <p className="text-xs text-amber-700">The previous sheet will be deleted when you save.</p>
                  )}
                </div>
              )}
            />
          </Card>

          {saved && (
            <Card title="Danger zone">
              <p className="text-sm text-muted">Deleting removes the product, its images and specification sheet permanently.</p>
              <Button variant="ghost" className="mt-3 text-red-700 hover:bg-red-50" onClick={() => setConfirmDelete(true)}>
                <Trash2 className="h-4 w-4" /> Delete product
              </Button>
            </Card>
          )}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-navy-900/10 bg-white/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <p className="hidden text-[13px] text-muted sm:block">{isDirty ? "You have unsaved changes." : "All changes saved."}</p>
          <div className="flex w-full gap-2 sm:w-auto">
            <Button variant="ghost" onClick={cancel} disabled={isSubmitting} className="flex-1 sm:flex-none">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || (!isNew && !isDirty)} className="flex-1 sm:flex-none">
              {isSubmitting ? <Spinner /> : <Save className="h-4 w-4" />}
              {isNew ? "Create product" : "Save changes"}
            </Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this product?"
        message={
          <>
            <strong>{saved?.name}</strong> will be permanently removed. This cannot be undone.
          </>
        }
        onConfirm={remove}
        onClose={() => setConfirmDelete(false)}
      />
    </form>
  );
}
