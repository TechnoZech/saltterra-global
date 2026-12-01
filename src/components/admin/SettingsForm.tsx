"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Plus, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { AttachedFile, UploadDropzone, discardUpload } from "@/components/admin/FileUpload";
import { adminInputCls, applyServerErrors, redirectToLogin } from "@/components/admin/form-utils";
import { Card } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import { apiFetch } from "@/lib/client-api";
import { cn } from "@/lib/utils";
import { changePasswordSchema, settingsSchema, type SettingsInput } from "@/lib/validation/admin";
import type { CompanySettingsDTO } from "@/types";
import type { z } from "zod";

const SOCIAL: { key: keyof SettingsInput["socialLinks"]; label: string; placeholder: string }[] = [
  { key: "linkedin", label: "LinkedIn", placeholder: "https://www.linkedin.com/company/…" },
  { key: "facebook", label: "Facebook", placeholder: "https://www.facebook.com/…" },
  { key: "instagram", label: "Instagram", placeholder: "https://www.instagram.com/…" },
  { key: "x", label: "X (Twitter)", placeholder: "https://x.com/…" },
  { key: "youtube", label: "YouTube", placeholder: "https://www.youtube.com/@…" },
];

const ADDRESS: { key: Exclude<keyof SettingsInput["address"], "mapUrl">; label: string; full?: boolean }[] = [
  { key: "line1", label: "Address line 1", full: true },
  { key: "line2", label: "Address line 2", full: true },
  { key: "city", label: "City" },
  { key: "region", label: "District / region" },
  { key: "state", label: "State" },
  { key: "country", label: "Country" },
];

function toInput(s: CompanySettingsDTO): SettingsInput {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { updatedAt, ...rest } = s;
  return rest;
}

export function SettingsForm({ initial }: { initial: CompanySettingsDTO }) {
  const router = useRouter();
  const pendingLogo = useRef<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<SettingsInput>({ resolver: zodResolver(settingsSchema), defaultValues: toInput(initial), mode: "onTouched" });
  const stats = useFieldArray({ control, name: "exportStatistics" });

  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const discardPendingLogo = () => {
    if (pendingLogo.current) void discardUpload(pendingLogo.current);
    pendingLogo.current = null;
  };

  async function onSubmit(values: SettingsInput) {
    try {
      const saved = await apiFetch<CompanySettingsDTO>("/api/admin/settings", { method: "PUT", json: values });
      pendingLogo.current = null;
      reset(toInput(saved));
      toast.success("Settings saved. The website has been updated.");
      router.refresh();
    } catch (err) {
      applyServerErrors(err, setError);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="space-y-6">
      <Card title="Company" description="Name and taglines used across the website and in search results.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Company name" htmlFor="s-name" required error={errors.companyName?.message} className="sm:col-span-2">
            <Input id="s-name" {...register("companyName")} invalid={!!errors.companyName} maxLength={120} />
          </Field>
          <Field label="Primary tagline" htmlFor="s-tagline" error={errors.tagline?.message}>
            <Input id="s-tagline" {...register("tagline")} maxLength={200} />
          </Field>
          <Field label="Secondary tagline" htmlFor="s-tagline2" error={errors.secondaryTagline?.message}>
            <Input id="s-tagline2" {...register("secondaryTagline")} maxLength={200} />
          </Field>
        </div>
      </Card>

      <Card title="Contact details" description="Used for click-to-call, email links, the WhatsApp button and enquiry follow-ups.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email" htmlFor="s-email" required error={errors.email?.message}>
            <Input id="s-email" type="email" {...register("email")} invalid={!!errors.email} />
          </Field>
          <Field label="Phone" htmlFor="s-phone" required error={errors.phone?.message}>
            <Input id="s-phone" type="tel" {...register("phone")} invalid={!!errors.phone} />
          </Field>
          <Field label="WhatsApp number" htmlFor="s-wa" required error={errors.whatsapp?.message} hint="Include the country code. Quote and appointment follow-ups open a chat with this number.">
            <Input id="s-wa" type="tel" {...register("whatsapp")} invalid={!!errors.whatsapp} />
          </Field>
          <Field label="Business hours" htmlFor="s-hours" error={errors.businessHours?.message} hint="e.g. Mon–Sat, 10:00–18:30 IST">
            <Input id="s-hours" {...register("businessHours")} maxLength={200} />
          </Field>
        </div>
      </Card>

      <Card title="Address">
        <div className="grid gap-5 sm:grid-cols-2">
          {ADDRESS.map((a) => (
            <Field key={a.key} label={a.label} htmlFor={`s-addr-${a.key}`} error={errors.address?.[a.key]?.message} className={cn(a.full && "sm:col-span-2")}>
              <Input id={`s-addr-${a.key}`} {...register(`address.${a.key}`)} maxLength={200} />
            </Field>
          ))}
          <Field label="Google Maps link" htmlFor="s-map" error={errors.address?.mapUrl?.message} hint="Paste a Google Maps share link. Used for the “Open in Maps” button." className="sm:col-span-2">
            <Input id="s-map" {...register("address.mapUrl")} invalid={!!errors.address?.mapUrl} placeholder="https://maps.google.com/…" />
          </Field>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Logo" description="Optional. Replaces the built-in logo in the website header. A transparent PNG at least 360 px wide works best.">
          <Controller
            control={control}
            name="logo"
            render={({ field }) => (
              <div className="space-y-3">
                {field.value && (
                  <AttachedFile
                    file={field.value}
                    onRemove={() => {
                      if (pendingLogo.current === field.value?.key) discardPendingLogo();
                      field.onChange(null);
                    }}
                  />
                )}
                <UploadDropzone
                  kind="logo"
                  compact
                  label={field.value ? "Replace logo" : "Upload logo"}
                  onUploaded={(ref) => {
                    discardPendingLogo();
                    pendingLogo.current = ref.key;
                    field.onChange({ ...ref, alt: "SaltTerra Global" });
                  }}
                />
              </div>
            )}
          />
        </Card>

        <Card title="Export statistics" description="Shown on the homepage. Only include figures you can substantiate.">
          {stats.fields.length > 0 && (
            <ul className="mb-3 space-y-2">
              {stats.fields.map((s, i) => (
                <li key={s.id} className="grid grid-cols-[6.5rem_minmax(0,1fr)_auto] items-start gap-2">
                  <input {...register(`exportStatistics.${i}.value`)} placeholder="50+" maxLength={20} aria-label="Value" className={cn(adminInputCls, errors.exportStatistics?.[i]?.value && "border-red-600/70")} />
                  <input {...register(`exportStatistics.${i}.label`)} placeholder="Containers shipped" maxLength={60} aria-label="Label" className={cn(adminInputCls, errors.exportStatistics?.[i]?.label && "border-red-600/70")} />
                  <div className="flex">
                    <button type="button" onClick={() => stats.move(i, i - 1)} disabled={i === 0} className="rounded p-2 text-muted hover:bg-navy-50 disabled:opacity-30" aria-label="Move up">
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => stats.move(i, i + 1)} disabled={i === stats.fields.length - 1} className="rounded p-2 text-muted hover:bg-navy-50 disabled:opacity-30" aria-label="Move down">
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => stats.remove(i)} className="rounded p-2 text-red-700 hover:bg-red-50" aria-label="Remove statistic">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {errors.exportStatistics && <p className="mb-3 text-[13px] text-red-700">Each statistic needs a value and a label.</p>}
          {stats.fields.length < 6 && (
            <Button variant="outline" size="sm" onClick={() => stats.append({ value: "", label: "" })}>
              <Plus className="h-4 w-4" /> Add statistic
            </Button>
          )}
          {stats.fields.length === 0 && <p className="mt-3 text-xs text-muted">With no statistics, the homepage statistics band is hidden.</p>}
        </Card>
      </div>

      <Card title="Social media" description="Leave blank to hide an icon. Links must start with https://.">
        <div className="grid gap-5 sm:grid-cols-2">
          {SOCIAL.map((s) => (
            <Field key={s.key} label={s.label} htmlFor={`s-social-${s.key}`} error={errors.socialLinks?.[s.key]?.message}>
              <Input id={`s-social-${s.key}`} {...register(`socialLinks.${s.key}`)} placeholder={s.placeholder} invalid={!!errors.socialLinks?.[s.key]} />
            </Field>
          ))}
        </div>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-navy-900/10 bg-white/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <p className="hidden text-[13px] text-muted sm:block">{isDirty ? "You have unsaved changes." : "All changes saved."}</p>
          <div className="flex w-full gap-2 sm:w-auto">
            <Button
              variant="ghost"
              onClick={() => {
                discardPendingLogo();
                reset();
              }}
              disabled={isSubmitting || !isDirty}
              className="flex-1 sm:flex-none"
            >
              Discard changes
            </Button>
            <Button type="submit" disabled={isSubmitting || !isDirty} className="flex-1 sm:flex-none">
              {isSubmitting ? <Spinner /> : <Save className="h-4 w-4" />}
              Save settings
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}

type PasswordInput = z.infer<typeof changePasswordSchema>;

export function ChangePasswordForm() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
    mode: "onTouched",
  });

  async function onSubmit(values: PasswordInput) {
    try {
      await apiFetch("/api/admin/password", { method: "POST", json: values });
      toast.success("Password changed. Please sign in again.");
      redirectToLogin();
    } catch (err) {
      applyServerErrors(err, setError);
    }
  }

  return (
    <Card title="Change password" description="You will be signed out on all devices after changing your password.">
      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="grid gap-5 sm:grid-cols-3">
        <Field label="Current password" htmlFor="pw-current" required error={errors.currentPassword?.message}>
          <Input id="pw-current" type="password" autoComplete="current-password" {...register("currentPassword")} invalid={!!errors.currentPassword} />
        </Field>
        <Field label="New password" htmlFor="pw-new" required error={errors.newPassword?.message} hint="At least 12 characters.">
          <Input id="pw-new" type="password" autoComplete="new-password" {...register("newPassword")} invalid={!!errors.newPassword} />
        </Field>
        <Field label="Confirm new password" htmlFor="pw-confirm" required error={errors.confirmPassword?.message}>
          <Input id="pw-confirm" type="password" autoComplete="new-password" {...register("confirmPassword")} invalid={!!errors.confirmPassword} />
        </Field>
        <div className="sm:col-span-3">
          <Button type="submit" variant="outline" disabled={isSubmitting}>
            {isSubmitting && <Spinner />}
            Change password
          </Button>
        </div>
      </form>
    </Card>
  );
}
