"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, ExternalLink, MapPinOff, Plus, Save, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Controller, useFieldArray, useForm, type Control, type FieldPath } from "react-hook-form";
import { toast } from "sonner";
import { ImageList, UploadDropzone, discardUpload } from "@/components/admin/FileUpload";
import { adminInputCls, applyServerErrors } from "@/components/admin/form-utils";
import { ListEditor } from "@/components/admin/ListEditor";
import { Card, Toggle } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { apiFetch } from "@/lib/client-api";
import { SHIPPING_TERM_OPTIONS } from "@/lib/constants";
import { COUNTRIES } from "@/lib/countries";
import { COUNTRY_COORDINATES } from "@/lib/geo";
import { cn } from "@/lib/utils";
import { exportCapabilitySchema, type ExportCapabilityInput } from "@/lib/validation/admin";
import type { ExportCapabilityDTO } from "@/types";

type ListKey = "packagingTypes" | "packagingWeights" | "shippingTerms" | "portsOfLoading";
type TextKey = "bulkSupply" | "containerLoading" | "monthlyCapacity" | "minimumOrderQuantity";

const LIST_SECTIONS: { key: ListKey; title: string; description: string; placeholder: string; suggestions?: readonly string[] }[] = [
  { key: "packagingTypes", title: "Packaging types", description: "Bag and packing formats you can supply.", placeholder: "e.g. PP woven bags" },
  { key: "packagingWeights", title: "Packaging weights", description: "Standard pack sizes.", placeholder: "e.g. 50 kg" },
  { key: "shippingTerms", title: "Shipping terms", description: "Incoterms you offer.", placeholder: "Add a term", suggestions: SHIPPING_TERM_OPTIONS },
  { key: "portsOfLoading", title: "Ports of loading", description: "Ports you regularly ship from.", placeholder: "Add a port" },
];

const TEXT_SECTIONS: { key: TextKey; title: string; description: string }[] = [
  { key: "bulkSupply", title: "Bulk supply", description: "How you handle bulk and loose supply." },
  { key: "containerLoading", title: "Container loading", description: "Container types and loading arrangements." },
  { key: "monthlyCapacity", title: "Monthly supply capacity", description: "Only enter a figure you can reliably commit to." },
  { key: "minimumOrderQuantity", title: "Minimum order quantity", description: "MOQ per order or per product." },
];

function toInput(d: ExportCapabilityDTO): ExportCapabilityInput {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { updatedAt, ...rest } = d;
  return { ...rest, destinationMarkets: [...rest.destinationMarkets].sort((a, b) => a.sortOrder - b.sortOrder) };
}

function SectionToggle({ control, name, disabled }: { control: Control<ExportCapabilityInput>; name: FieldPath<ExportCapabilityInput>; disabled?: boolean }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => <Toggle checked={Boolean(field.value)} onChange={field.onChange} disabled={disabled} label="Published" />}
    />
  );
}

export function ExportCapabilitiesForm({ initial }: { initial: ExportCapabilityDTO }) {
  const pendingUploads = useRef(new Set<string>());
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    getValues,
    setValue,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ExportCapabilityInput>({
    resolver: zodResolver(exportCapabilitySchema),
    defaultValues: toInput(initial),
  });
  const markets = useFieldArray({ control, name: "destinationMarkets" });

  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  async function onSubmit(values: ExportCapabilityInput) {
    const payload = { ...values, destinationMarkets: values.destinationMarkets.map((m, i) => ({ ...m, sortOrder: i + 1 })) };
    try {
      const saved = await apiFetch<ExportCapabilityDTO>("/api/admin/export-capabilities", { method: "PUT", json: payload });
      pendingUploads.current.clear();
      reset(toInput(saved));
      toast.success("Export capabilities saved");
    } catch (err) {
      applyServerErrors(err, setError);
    }
  }

  function discardChanges() {
    for (const key of pendingUploads.current) void discardUpload(key);
    pendingUploads.current.clear();
    reset();
  }

  const masterPublished = watch("isPublished");
  const usedCountries = new Set(watch("destinationMarkets").map((m) => m.country));
  const firstFreeCountry = COUNTRIES.find((c) => c !== "India" && !usedCountries.has(c)) ?? "";

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="space-y-6 pb-24">
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Controller
            control={control}
            name="isPublished"
            render={({ field }) => (
              <Toggle
                checked={field.value}
                onChange={field.onChange}
                label="Show export capabilities on the website"
                description="Master switch. When off, all sections below are hidden from the Global Reach page."
              />
            )}
          />
          <a href="/global-reach" target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-950">
            View Global Reach page <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </Card>

      <div className={cn("space-y-6 transition-opacity", !masterPublished && "opacity-60")}>
        <Card
          title="Destination markets"
          description="Current markets are countries you have already exported to. Target markets are countries you are actively developing. Both appear on the world map."
        >
          {markets.fields.length > 0 && (
            <ul className="mb-4 divide-y divide-navy-900/8 rounded border border-navy-900/12">
              {markets.fields.map((m, i) => {
                const country = watch(`destinationMarkets.${i}.country`);
                return (
                  <li key={m.id} className="grid gap-2 p-3 sm:grid-cols-[minmax(0,12rem)_9rem_minmax(0,1fr)_auto] sm:items-center">
                    <div>
                      <select {...register(`destinationMarkets.${i}.country`)} defaultValue={m.country} aria-label="Country" className={adminInputCls}>
                        {COUNTRIES.filter((c) => c !== "India").map((c) => (
                          <option key={c} value={c} disabled={c !== country && usedCountries.has(c)}>
                            {c}
                          </option>
                        ))}
                      </select>
                      {!COUNTRY_COORDINATES[country] && (
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-700">
                          <MapPinOff className="h-3 w-3" aria-hidden /> Listed, but not plotted on the map
                        </p>
                      )}
                    </div>
                    <select {...register(`destinationMarkets.${i}.status`)} defaultValue={m.status} aria-label="Market status" className={adminInputCls}>
                      <option value="current">Current market</option>
                      <option value="target">Target market</option>
                    </select>
                    <input {...register(`destinationMarkets.${i}.note`)} placeholder="Optional public note, e.g. main port served" maxLength={200} aria-label="Note" className={adminInputCls} />
                    <div className="flex items-center justify-between gap-2 sm:justify-end">
                      <Controller
                        control={control}
                        name={`destinationMarkets.${i}.isPublished`}
                        render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label={<span className="sr-only sm:not-sr-only">Shown</span>} />}
                      />
                      <div className="flex">
                        <button type="button" onClick={() => markets.move(i, i - 1)} disabled={i === 0} className="rounded p-2 text-muted hover:bg-navy-50 disabled:opacity-30" aria-label="Move up">
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => markets.move(i, i + 1)}
                          disabled={i === markets.fields.length - 1}
                          className="rounded p-2 text-muted hover:bg-navy-50 disabled:opacity-30"
                          aria-label="Move down"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => markets.remove(i)} className="rounded p-2 text-red-700 hover:bg-red-50" aria-label={`Remove ${country}`}>
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {errors.destinationMarkets && <p className="mb-3 text-[13px] text-red-700">Check the destination markets — each needs a valid country.</p>}
          <Button
            variant="outline"
            size="sm"
            disabled={!firstFreeCountry}
            onClick={() => markets.append({ country: firstFreeCountry, status: "target", note: "", isPublished: true, sortOrder: markets.fields.length + 1 })}
          >
            <Plus className="h-4 w-4" /> Add market
          </Button>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          {LIST_SECTIONS.map((s) => (
            <Card key={s.key} title={s.title} description={s.description} actions={<SectionToggle control={control} name={`${s.key}.isPublished`} />}>
              <Controller
                control={control}
                name={`${s.key}.items`}
                render={({ field }) => <ListEditor value={field.value} onChange={field.onChange} placeholder={s.placeholder} suggestions={s.suggestions} max={40} />}
              />
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {TEXT_SECTIONS.map((s) => (
            <Card key={s.key} title={s.title} description={s.description} actions={<SectionToggle control={control} name={`${s.key}.isPublished`} />}>
              <textarea
                {...register(`${s.key}.text`)}
                rows={3}
                maxLength={1000}
                aria-label={s.title}
                className="w-full rounded-[3px] border border-navy-900/15 bg-white px-3 py-2.5 text-sm text-navy-900 outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
              />
              {errors[s.key]?.text && <p className="mt-1 text-[13px] text-red-700">{errors[s.key]?.text?.message}</p>}
            </Card>
          ))}
        </div>

        <Card title="Shipment photographs" description="Real photos of your packing, loading and dispatch." actions={<SectionToggle control={control} name="shipmentImagesPublished" />}>
          <Controller
            control={control}
            name="shipmentImages"
            render={({ field }) => (
              <>
                <ImageList
                  images={field.value}
                  onChange={field.onChange}
                  onRemove={(ref) => {
                    if (pendingUploads.current.delete(ref.key)) void discardUpload(ref.key);
                  }}
                />
                {field.value.length < 24 && (
                  <UploadDropzone
                    kind="shipment-image"
                    multiple
                    label="Upload shipment photos"
                    onUploaded={(ref) => {
                      pendingUploads.current.add(ref.key);
                      setValue("shipmentImages", [...getValues("shipmentImages"), { ...ref, alt: "SaltTerra Global shipment" }], { shouldDirty: true });
                    }}
                  />
                )}
              </>
            )}
          />
        </Card>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-navy-900/10 bg-white/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <p className="hidden text-[13px] text-muted sm:block">{isDirty ? "You have unsaved changes." : "All changes saved."}</p>
          <div className="flex w-full gap-2 sm:w-auto">
            <Button variant="ghost" onClick={discardChanges} disabled={isSubmitting || !isDirty} className="flex-1 sm:flex-none">
              Discard changes
            </Button>
            <Button type="submit" disabled={isSubmitting || !isDirty} className="flex-1 sm:flex-none">
              {isSubmitting ? <Spinner /> : <Save className="h-4 w-4" />}
              Save changes
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
