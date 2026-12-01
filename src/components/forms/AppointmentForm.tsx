"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CalendarCheck, MonitorSmartphone, Phone, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { DatePicker } from "@/components/forms/DatePicker";
import { HoneypotField } from "@/components/forms/HoneypotField";
import { DetectTimeZoneButton, TimeZoneSelect } from "@/components/forms/TimeZoneSelect";
import { SuccessPanel } from "@/components/modals/SuccessPanel";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import { ClientApiError, apiFetch, newSubmissionToken } from "@/lib/client-api";
import { DEFAULT_TIMEZONE, MEETING_TIME_SLOTS, MEETING_TYPES } from "@/lib/constants";
import { COUNTRIES } from "@/lib/countries";
import { cn, formatCalendarDate } from "@/lib/utils";
import { appointmentFormSchema, type AppointmentFormValues } from "@/lib/validation/appointment";
import { appointmentWhatsAppMessage, whatsappUrl } from "@/lib/whatsapp";

const EMPTY: AppointmentFormValues = {
  fullName: "",
  companyName: "",
  email: "",
  phone: "",
  country: "",
  preferredDate: "",
  preferredTime: "",
  timeZone: DEFAULT_TIMEZONE,
  meetingType: "Online Meeting",
  meetingPurpose: "",
  message: "",
};

const MEETING_ICONS = {
  "Online Meeting": MonitorSmartphone,
  "Phone Call": Phone,
  "Business Discussion": Users,
} as const;

export function AppointmentForm({
  whatsapp,
  onClose,
  onSubmittingChange,
  idPrefix = "appt",
}: {
  whatsapp: string;
  onClose?: () => void;
  onSubmittingChange?: (submitting: boolean) => void;
  idPrefix?: string;
}) {
  const [success, setSuccess] = useState<{ appointmentId: string; values: AppointmentFormValues } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const tokenRef = useRef("");
  const startedAtRef = useRef(0);
  const honeypotRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    tokenRef.current = newSubmissionToken();
    startedAtRef.current = Date.now();
  }, []);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: EMPTY,
    mode: "onTouched",
  });

  useEffect(() => onSubmittingChange?.(isSubmitting), [isSubmitting, onSubmittingChange]);
  const meetingType = watch("meetingType");
  const timeZone = watch("timeZone");

  async function onSubmit(values: AppointmentFormValues) {
    setServerError(null);
    try {
      const data = await apiFetch<{ appointmentId: string }>("/api/appointments", {
        method: "POST",
        json: { ...values, submissionToken: tokenRef.current, startedAt: startedAtRef.current, website: honeypotRef.current?.value ?? "" },
      });
      setSuccess({ appointmentId: data.appointmentId, values });
    } catch (err) {
      if (err instanceof ClientApiError) {
        if (err.details) {
          for (const [field, messages] of Object.entries(err.details)) {
            if (field in EMPTY) setError(field as keyof AppointmentFormValues, { message: messages[0] });
          }
        }
        setServerError(err.message);
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    }
  }

  if (success) {
    const v = success.values;
    const href = whatsappUrl(
      whatsapp,
      appointmentWhatsAppMessage({
        appointmentId: success.appointmentId,
        fullName: v.fullName,
        companyName: v.companyName,
        preferredDate: v.preferredDate ? formatCalendarDate(v.preferredDate) : "",
        preferredTime: v.preferredTime,
        timeZone: v.timeZone,
        meetingType: v.meetingType,
      }),
    );
    return (
      <SuccessPanel
        title="Your appointment request has been received."
        message="Thank you for your interest in SaltTerra Global. Our team will contact you to coordinate the meeting."
        referenceLabel="Reference ID"
        referenceId={success.appointmentId}
        whatsappHref={href}
        onClose={() => {
          onClose?.();
          setSuccess(null);
          reset(EMPTY);
          tokenRef.current = newSubmissionToken();
          startedAtRef.current = Date.now();
        }}
      >
        <p className="mx-auto mt-4 max-w-sm text-xs leading-relaxed text-muted">
          This is a meeting request, not a confirmed booking. The final date and time will be agreed with you directly.
        </p>
      </SuccessPanel>
    );
  }

  const id = (name: string) => `${idPrefix}-${name}`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative">
      <HoneypotField ref={honeypotRef} />
      {serverError && (
        <div role="alert" className="mb-6 flex gap-3 rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{serverError} Your details have been kept so you can try again.</p>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full Name" htmlFor={id("fullName")} required error={errors.fullName?.message}>
          <Input id={id("fullName")} autoComplete="name" data-autofocus invalid={!!errors.fullName} {...register("fullName")} />
        </Field>
        <Field label="Company Name" htmlFor={id("companyName")} error={errors.companyName?.message}>
          <Input id={id("companyName")} autoComplete="organization" {...register("companyName")} />
        </Field>
        <Field label="Business Email" htmlFor={id("email")} required error={errors.email?.message}>
          <Input id={id("email")} type="email" inputMode="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field label="Phone / WhatsApp" htmlFor={id("phone")} error={errors.phone?.message}>
          <Input id={id("phone")} type="tel" inputMode="tel" autoComplete="tel" invalid={!!errors.phone} {...register("phone")} />
        </Field>
        <Field label="Country" htmlFor={id("country")} error={errors.country?.message} className="sm:col-span-2">
          <Select id={id("country")} autoComplete="country-name" invalid={!!errors.country} {...register("country")}>
            <option value="">Select your country</option>
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="mt-8 border-t border-navy-900/8 pt-7">
        <p className="mb-5 text-xs font-semibold tracking-[0.18em] text-gold-600 uppercase">Meeting preferences</p>

        <fieldset>
          <legend className="mb-2 text-[13px] font-semibold text-navy-900">Meeting Type</legend>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {MEETING_TYPES.map((type) => {
              const Icon = MEETING_ICONS[type];
              const active = meetingType === type;
              return (
                <label
                  key={type}
                  className={cn(
                    "flex min-h-12 cursor-pointer items-center gap-2.5 rounded-[3px] border px-3.5 py-2.5 text-sm font-medium transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-navy-700/20",
                    active ? "border-navy-900 bg-navy-900 text-white" : "border-navy-900/15 bg-white text-navy-900 hover:border-navy-900/35",
                  )}
                >
                  <input type="radio" value={type} className="sr-only" {...register("meetingType")} />
                  <Icon className={cn("h-4 w-4 shrink-0", active ? "text-gold-300" : "text-navy-700")} aria-hidden />
                  {type}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Preferred Date" htmlFor={id("preferredDate")} error={errors.preferredDate?.message} className="sm:col-span-2">
            <Controller
              control={control}
              name="preferredDate"
              render={({ field }) => (
                <DatePicker id={id("preferredDate")} value={field.value ?? ""} onChange={field.onChange} invalid={!!errors.preferredDate} />
              )}
            />
          </Field>
          <Field label="Preferred Time" htmlFor={id("preferredTime")} error={errors.preferredTime?.message}>
            <Select id={id("preferredTime")} invalid={!!errors.preferredTime} {...register("preferredTime")}>
              <option value="">Select a time</option>
              {MEETING_TIME_SLOTS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Time Zone"
            htmlFor={id("timeZone")}
            required
            error={errors.timeZone?.message}
            hint={<DetectTimeZoneButton onDetect={(tz) => setValue("timeZone", tz, { shouldValidate: true })} />}
          >
            <TimeZoneSelect id={id("timeZone")} invalid={!!errors.timeZone} {...register("timeZone")} />
          </Field>
          {timeZone !== DEFAULT_TIMEZONE && (
            <p className="-mt-2 text-xs text-muted sm:col-span-2">
              <CalendarCheck className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden />
              Times are in your selected time zone. Our team is based in India (IST, UTC+05:30).
            </p>
          )}
          <Field label="Meeting Purpose" htmlFor={id("meetingPurpose")} error={errors.meetingPurpose?.message} className="sm:col-span-2">
            <Input id={id("meetingPurpose")} placeholder="e.g. Discuss bulk supply of refined salt" {...register("meetingPurpose")} />
          </Field>
          <Field label="Additional Message" htmlFor={id("message")} error={errors.message?.message} className="sm:col-span-2">
            <Textarea id={id("message")} rows={3} {...register("message")} />
          </Field>
        </div>
      </div>

      <div className="sticky bottom-0 -mx-5 mt-8 border-t border-navy-900/8 bg-salt/95 px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:pb-0 sm:backdrop-blur-none">
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isSubmitting}>
          {isSubmitting ? <Spinner /> : <CalendarCheck className="h-4 w-4" aria-hidden />}
          {isSubmitting ? "Sending request…" : "Request Appointment"}
        </Button>
        <p className="mt-3 text-xs text-muted">We will contact you to confirm a suitable time. Submitting this form does not book a meeting.</p>
      </div>
    </form>
  );
}
