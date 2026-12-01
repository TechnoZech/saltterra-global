"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Award, FileText, ImageIcon, Pencil, Plus, Trash2, TriangleAlert } from "lucide-react";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { AttachedFile, UploadDropzone, discardUpload } from "@/components/admin/FileUpload";
import { applyServerErrors } from "@/components/admin/form-utils";
import { EmptyState, StatusBadge, Toggle } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { certificateValidity } from "@/lib/certificates";
import { apiFetch } from "@/lib/client-api";
import { cn, formatDate } from "@/lib/utils";
import { certificateSchema, type CertificateInput } from "@/lib/validation/admin";
import type { CertificateDTO, FileRef } from "@/types";

const TYPE_SUGGESTIONS = ["FSSAI", "ISO 9001", "ISO 22000", "HACCP", "Halal", "APEDA", "IEC", "GST", "Other"];

const VALIDITY = {
  valid: { label: "Valid", cls: "text-emerald-700" },
  expiring: { label: "Renewal due within 60 days", cls: "text-amber-700" },
  expired: { label: "Expired", cls: "text-red-700" },
  none: { label: "No expiry date", cls: "text-muted" },
} as const;

const dateOnly = (iso: string | null) => (iso ? iso.slice(0, 10) : "");

function toInput(c: CertificateDTO | null, nextOrder: number): CertificateInput {
  return {
    title: c?.title ?? "",
    type: c?.type ?? "",
    issuingAuthority: c?.issuingAuthority ?? "",
    certificateNumber: c?.certificateNumber ?? "",
    issueDate: dateOnly(c?.issueDate ?? null),
    expiryDate: dateOnly(c?.expiryDate ?? null),
    file: c?.file ?? null,
    status: c?.status ?? "pending",
    description: c?.description ?? "",
    isPublished: c?.isPublished ?? false,
    displayOrder: c?.displayOrder ?? nextOrder,
  };
}

export function CertificatesManager({ initial }: { initial: CertificateDTO[] }) {
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<CertificateDTO | "new" | null>(null);
  const [toDelete, setToDelete] = useState<CertificateDTO | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const nextOrder = items.reduce((m, c) => Math.max(m, c.displayOrder), 0) + 1;

  const upsert = (c: CertificateDTO) =>
    setItems((list) => {
      const exists = list.some((x) => x.id === c.id);
      const next = exists ? list.map((x) => (x.id === c.id ? c : x)) : [...list, c];
      return next.sort((a, b) => a.displayOrder - b.displayOrder);
    });

  async function togglePublish(c: CertificateDTO, isPublished: boolean) {
    if (isPublished && !c.file) {
      toast.error("Upload the certificate document before publishing.");
      return;
    }
    setBusyId(c.id);
    try {
      const updated = await apiFetch<CertificateDTO>(`/api/admin/certificates/${c.id}`, {
        method: "PATCH",
        json: { ...toInput(c, 0), isPublished },
      });
      upsert(updated);
      toast.success(isPublished ? "Certificate published" : "Certificate hidden from website");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  async function remove() {
    if (!toDelete) return;
    try {
      await apiFetch(`/api/admin/certificates/${toDelete.id}`, { method: "DELETE" });
      setItems((list) => list.filter((x) => x.id !== toDelete.id));
      toast.success("Certificate deleted");
      setToDelete(null);
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" /> Add certificate
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-md border border-navy-900/10 bg-white">
          <EmptyState
            icon={Award}
            title="No certificates yet"
            description="Add certificates as you receive them. Only published certificates with an uploaded document appear on the website."
          />
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((c) => {
            const validity = certificateValidity(c.expiryDate);
            return (
              <li key={c.id} className="flex flex-col rounded-md border border-navy-900/10 bg-white">
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded",
                        c.file ? (c.fileType === "pdf" ? "bg-red-50 text-red-700" : "bg-navy-50 text-navy-700") : "bg-mist text-muted",
                      )}
                    >
                      {c.fileType === "image" ? <ImageIcon className="h-5 w-5" aria-hidden /> : <FileText className="h-5 w-5" aria-hidden />}
                    </span>
                    <StatusBadge status={c.isPublished ? "Published" : "Hidden"} />
                  </div>
                  {c.type && <p className="mt-4 text-[11px] font-semibold tracking-[0.14em] text-gold-600 uppercase">{c.type}</p>}
                  <h3 className="mt-1 text-base font-bold text-navy-900">{c.title}</h3>
                  {c.issuingAuthority && <p className="mt-0.5 text-[13px] text-muted">{c.issuingAuthority}</p>}

                  <dl className="mt-4 grid grid-cols-2 gap-3 text-[13px]">
                    <div className="col-span-2">
                      <dt className="text-xs text-muted">Certificate no.</dt>
                      <dd className="font-medium break-all text-navy-900">{c.certificateNumber || "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted">Issued</dt>
                      <dd className="font-medium text-navy-900">{formatDate(c.issueDate)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted">Expires</dt>
                      <dd className="font-medium text-navy-900">{formatDate(c.expiryDate)}</dd>
                    </div>
                  </dl>
                  <p className={cn("mt-3 text-xs font-semibold", VALIDITY[validity].cls)}>{VALIDITY[validity].label}</p>
                  {!c.file && (
                    <p className="mt-3 inline-flex items-center gap-1.5 rounded bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800">
                      <TriangleAlert className="h-3.5 w-3.5" aria-hidden /> Placeholder — no document uploaded
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-navy-900/8 px-5 py-3">
                  <Toggle checked={c.isPublished} disabled={busyId === c.id} onChange={(v) => void togglePublish(c, v)} label="Published" />
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing(c)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[3px] border border-navy-900/15 px-3 text-[13px] font-semibold text-navy-900 hover:bg-navy-50"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setToDelete(c)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-[3px] text-red-700 hover:bg-red-50"
                      aria-label={`Delete ${c.title}`}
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

      <CertificateEditor
        key={editing === "new" ? "new" : (editing?.id ?? "closed")}
        open={editing !== null}
        certificate={editing === "new" ? null : editing}
        nextOrder={nextOrder}
        onClose={() => setEditing(null)}
        onSaved={(c) => {
          upsert(c);
          setEditing(null);
        }}
      />

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this certificate?"
        message={
          <>
            <strong>{toDelete?.title}</strong> and its uploaded document will be permanently deleted.
          </>
        }
        onConfirm={remove}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}

function CertificateEditor({
  open,
  certificate,
  nextOrder,
  onClose,
  onSaved,
}: {
  open: boolean;
  certificate: CertificateDTO | null;
  nextOrder: number;
  onClose: () => void;
  onSaved: (c: CertificateDTO) => void;
}) {
  const pendingUpload = useRef<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CertificateInput>({
    resolver: zodResolver(certificateSchema),
    defaultValues: toInput(certificate, nextOrder),
    mode: "onTouched",
  });

  const discardPending = () => {
    if (pendingUpload.current) void discardUpload(pendingUpload.current);
    pendingUpload.current = null;
  };

  const close = () => {
    discardPending();
    onClose();
  };

  async function onSubmit(values: CertificateInput) {
    try {
      const saved = certificate
        ? await apiFetch<CertificateDTO>(`/api/admin/certificates/${certificate.id}`, { method: "PATCH", json: values })
        : await apiFetch<CertificateDTO>("/api/admin/certificates", { method: "POST", json: values });
      pendingUpload.current = null;
      toast.success(certificate ? "Certificate saved" : "Certificate added");
      onSaved(saved);
    } catch (err) {
      applyServerErrors(err, setError);
    }
  }

  const file = watch("file");

  return (
    <Modal
      open={open}
      onClose={close}
      dismissible={!isSubmitting}
      title={certificate ? "Edit certificate" : "Add certificate"}
      description="Enter details exactly as shown on the official document. Leave fields blank rather than estimating."
    >
      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Certificate title" htmlFor="c-title" required error={errors.title?.message} className="sm:col-span-2">
            <Input id="c-title" {...register("title")} invalid={!!errors.title} maxLength={160} data-autofocus />
          </Field>
          <Field label="Certification type" htmlFor="c-type" error={errors.type?.message}>
            <Input id="c-type" list="cert-types" {...register("type")} maxLength={80} />
            <datalist id="cert-types">
              {TYPE_SUGGESTIONS.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </Field>
          <Field label="Certificate number" htmlFor="c-number" error={errors.certificateNumber?.message}>
            <Input id="c-number" {...register("certificateNumber")} maxLength={120} />
          </Field>
          <Field label="Issuing authority" htmlFor="c-authority" error={errors.issuingAuthority?.message} className="sm:col-span-2">
            <Input id="c-authority" {...register("issuingAuthority")} maxLength={160} />
          </Field>
          <Field label="Issue date" htmlFor="c-issue" error={errors.issueDate?.message}>
            <Input id="c-issue" type="date" {...register("issueDate")} invalid={!!errors.issueDate} />
          </Field>
          <Field label="Expiry date" htmlFor="c-expiry" error={errors.expiryDate?.message}>
            <Input id="c-expiry" type="date" {...register("expiryDate")} invalid={!!errors.expiryDate} />
          </Field>
          <Field label="Status" htmlFor="c-status" required error={errors.status?.message}>
            <Select id="c-status" {...register("status")}>
              <option value="pending">Pending / applied</option>
              <option value="active">Active</option>
              <option value="expired">Expired</option>
            </Select>
          </Field>
          <Field label="Display order" htmlFor="c-order" required error={errors.displayOrder?.message}>
            <Input id="c-order" type="number" min={0} {...register("displayOrder", { valueAsNumber: true })} invalid={!!errors.displayOrder} />
          </Field>
          <Field label="Short description" htmlFor="c-desc" error={errors.description?.message} className="sm:col-span-2">
            <Textarea id="c-desc" rows={2} {...register("description")} maxLength={600} />
          </Field>
        </div>

        <div>
          <p className="mb-2 text-[13px] font-semibold text-navy-900">Certificate document</p>
          <Controller
            control={control}
            name="file"
            render={({ field }) => (
              <div className="space-y-3">
                {field.value && (
                  <AttachedFile
                    file={field.value}
                    onRemove={() => {
                      if (pendingUpload.current === field.value?.key) discardPending();
                      field.onChange(null);
                    }}
                  />
                )}
                <UploadDropzone
                  kind="certificate"
                  compact
                  label={field.value ? "Replace document" : "Upload certificate (PDF or image)"}
                  onUploaded={(ref: FileRef) => {
                    discardPending();
                    pendingUpload.current = ref.key;
                    field.onChange({ ...ref, alt: watch("title") });
                  }}
                />
              </div>
            )}
          />
        </div>

        <Controller
          control={control}
          name="isPublished"
          render={({ field }) => (
            <div>
              <Toggle
                checked={field.value}
                onChange={field.onChange}
                disabled={!file && !field.value}
                label="Show on website"
                description={file ? "Displayed on the Quality & Certifications page." : "Upload the document first to enable publishing."}
              />
              {errors.isPublished && <p className="mt-1.5 text-[13px] text-red-700">{errors.isPublished.message}</p>}
            </div>
          )}
        />

        <div className="flex flex-col-reverse gap-2 border-t border-navy-900/8 pt-5 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Spinner />}
            {certificate ? "Save certificate" : "Add certificate"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
