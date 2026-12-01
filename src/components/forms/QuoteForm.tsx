"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Send } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { SuccessPanel } from "@/components/modals/SuccessPanel";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Spinner";
import { HoneypotField } from "@/components/forms/HoneypotField";
import { ClientApiError, apiFetch, newSubmissionToken } from "@/lib/client-api";
import {
  ENQUIRY_OTHER_CATEGORY,
  ENQUIRY_OTHER_PRODUCTS,
  PRODUCT_CATEGORIES,
  QUANTITY_UNITS,
  categoryLabel,
  type ENQUIRY_SOURCES,
} from "@/lib/constants";
import { COUNTRIES } from "@/lib/countries";
import { enquiryFormSchema, type EnquiryFormValues } from "@/lib/validation/enquiry";
import { cn } from "@/lib/utils";
import { quoteWhatsAppMessage, whatsappUrl } from "@/lib/whatsapp";
import type { ProductSummary } from "@/types";

type Success = { enquiryId: string; values: EnquiryFormValues };

const EMPTY: EnquiryFormValues = {
  fullName: "",
  companyName: "",
  email: "",
  phone: "",
  country: "",
  productCategory: "" as EnquiryFormValues["productCategory"],
  productInterestedIn: "",
  estimatedQuantity: "",
  quantityUnit: "MT",
  packagingPreference: "",
  destinationPort: "",
  message: "",
};

export function QuoteForm({
  products,
  whatsapp,
  prefill,
  source = "quote-modal",
  onClose,
  onSubmittingChange,
  idPrefix = "quote",
  stickySubmit = true,
}: {
  products: ProductSummary[];
  whatsapp: string;
  prefill?: { category?: string; product?: string };
  source?: (typeof ENQUIRY_SOURCES)[number];
  onClose?: () => void;
  onSubmittingChange?: (submitting: boolean) => void;
  idPrefix?: string;
  stickySubmit?: boolean;
}) {
  const [success, setSuccess] = useState<Success | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const tokenRef = useRef<string>("");
  const startedAtRef = useRef<number>(0);
  const honeypotRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    tokenRef.current = newSubmissionToken();
    startedAtRef.current = Date.now();
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquiryFormSchema),
    defaultValues: EMPTY,
    mode: "onTouched",
  });

  useEffect(() => onSubmittingChange?.(isSubmitting), [isSubmitting, onSubmittingChange]);

  const pendingProductRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (prefill?.category) setValue("productCategory", prefill.category as EnquiryFormValues["productCategory"]);
    pendingProductRef.current = prefill?.product;
  }, [prefill?.category, prefill?.product, setValue]);

  const category = watch("productCategory");
  const selectedProduct = watch("productInterestedIn");
  const quantity = watch("estimatedQuantity");

  const productOptions = useMemo(() => {
    if (category === "other") return ENQUIRY_OTHER_PRODUCTS;
    return products.filter((p) => p.category === category).map((p) => p.name);
  }, [category, products]);

  // The product <option> only exists once the category's options have rendered.
  useEffect(() => {
    const pending = pendingProductRef.current;
    if (pending && productOptions.includes(pending)) {
      setValue("productInterestedIn", pending);
      pendingProductRef.current = undefined;
    }
  }, [productOptions, setValue]);

  useEffect(() => {
    if (selectedProduct && category && !productOptions.includes(selectedProduct)) setValue("productInterestedIn", "");
  }, [category, productOptions, selectedProduct, setValue]);

  async function onSubmit(values: EnquiryFormValues) {
    setServerError(null);
    try {
      const data = await apiFetch<{ enquiryId: string }>("/api/enquiries", {
        method: "POST",
        json: {
          ...values,
          source,
          submissionToken: tokenRef.current,
          startedAt: startedAtRef.current,
          website: honeypotRef.current?.value ?? "",
        },
      });
      setSuccess({ enquiryId: data.enquiryId, values });
    } catch (err) {
      if (err instanceof ClientApiError) {
        if (err.details) {
          for (const [field, messages] of Object.entries(err.details)) {
            if (field in EMPTY) setError(field as keyof EnquiryFormValues, { message: messages[0] });
          }
        }
        setServerError(err.message);
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    }
  }

  function startOver() {
    setSuccess(null);
    reset(EMPTY);
    tokenRef.current = newSubmissionToken();
    startedAtRef.current = Date.now();
  }

  if (success) {
    const v = success.values;
    const productLabel =
      v.productCategory === "other" ? v.productInterestedIn : `${v.productInterestedIn} (${categoryLabel(v.productCategory)})`;
    const href = whatsappUrl(
      whatsapp,
      quoteWhatsAppMessage({
        enquiryId: success.enquiryId,
        fullName: v.fullName,
        companyName: v.companyName,
        country: v.country,
        productInterestedIn: productLabel,
        estimatedQuantity: v.estimatedQuantity,
        quantityUnit: v.quantityUnit,
        destinationPort: v.destinationPort,
      }),
    );
    return (
      <SuccessPanel
        title="Your quote request has been received."
        message={
          <>
            Thank you, {v.fullName.split(" ")[0]}. Our export team will review your requirements and contact you at{" "}
            <span className="font-semibold text-navy-900">{v.email}</span>.
          </>
        }
        referenceLabel="Enquiry ID"
        referenceId={success.enquiryId}
        whatsappHref={href}
        onClose={() => {
          if (onClose) onClose();
          startOver();
        }}
      />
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

      <fieldset className="space-y-5">
        <legend className="mb-4 text-xs font-semibold tracking-[0.18em] text-gold-600 uppercase">Your details</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full Name" htmlFor={id("fullName")} required error={errors.fullName?.message}>
            <Input id={id("fullName")} autoComplete="name" invalid={!!errors.fullName} data-autofocus {...register("fullName")} />
          </Field>
          <Field label="Company Name" htmlFor={id("companyName")} required error={errors.companyName?.message}>
            <Input id={id("companyName")} autoComplete="organization" invalid={!!errors.companyName} {...register("companyName")} />
          </Field>
          <Field label="Business Email" htmlFor={id("email")} required error={errors.email?.message}>
            <Input id={id("email")} type="email" inputMode="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
          </Field>
          <Field label="Phone / WhatsApp" htmlFor={id("phone")} required error={errors.phone?.message} hint="Include country code, e.g. +968 9123 4567">
            <Input id={id("phone")} type="tel" inputMode="tel" autoComplete="tel" invalid={!!errors.phone} {...register("phone")} />
          </Field>
          <Field label="Country" htmlFor={id("country")} required error={errors.country?.message} className="sm:col-span-2">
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
      </fieldset>

      <fieldset className="mt-8 space-y-5 border-t border-navy-900/8 pt-7">
        <legend className="sr-only">Requirement</legend>
        <p className="text-xs font-semibold tracking-[0.18em] text-gold-600 uppercase" aria-hidden>
          Requirement
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Product Category" htmlFor={id("productCategory")} required error={errors.productCategory?.message}>
            <Select id={id("productCategory")} invalid={!!errors.productCategory} {...register("productCategory")}>
              <option value="">Select a category</option>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
              <option value={ENQUIRY_OTHER_CATEGORY.value}>{ENQUIRY_OTHER_CATEGORY.label}</option>
            </Select>
          </Field>
          <Field label="Product Interested In" htmlFor={id("productInterestedIn")} required error={errors.productInterestedIn?.message}>
            <Select
              id={id("productInterestedIn")}
              invalid={!!errors.productInterestedIn}
              disabled={!category}
              {...register("productInterestedIn")}
            >
              <option value="">{category ? "Select a product" : "Choose a category first"}</option>
              {productOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-[1fr_8.5rem] gap-3 sm:col-span-2 sm:grid-cols-[1fr_10rem]">
            <Field label="Estimated Quantity" htmlFor={id("estimatedQuantity")} error={errors.estimatedQuantity?.message}>
              <Input id={id("estimatedQuantity")} inputMode="decimal" placeholder="e.g. 500" invalid={!!errors.estimatedQuantity} {...register("estimatedQuantity")} />
            </Field>
            <Field label="Unit" htmlFor={id("quantityUnit")} required={false} error={errors.quantityUnit?.message}>
              <Select id={id("quantityUnit")} disabled={!quantity} {...register("quantityUnit")}>
                {QUANTITY_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Packaging Preference" htmlFor={id("packagingPreference")} error={errors.packagingPreference?.message}>
            <Input id={id("packagingPreference")} placeholder="e.g. 25 kg PP bags, jumbo bags" {...register("packagingPreference")} />
          </Field>
          <Field label="Destination Port" htmlFor={id("destinationPort")} error={errors.destinationPort?.message}>
            <Input id={id("destinationPort")} placeholder="e.g. Port Sultan Qaboos" {...register("destinationPort")} />
          </Field>
          <Field label="Additional Message" htmlFor={id("message")} error={errors.message?.message} className="sm:col-span-2">
            <Textarea
              id={id("message")}
              rows={4}
              placeholder="Specifications, delivery timelines, certifications required or any other details"
              {...register("message")}
            />
          </Field>
        </div>
      </fieldset>

      <div
        className={cn(
          "mt-8",
          stickySubmit &&
            "sticky bottom-0 -mx-5 border-t border-navy-900/8 bg-salt/95 px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:pb-0 sm:backdrop-blur-none",
        )}
      >
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isSubmitting}>
          {isSubmitting ? <Spinner /> : <Send className="h-4 w-4" aria-hidden />}
          {isSubmitting ? "Submitting…" : "Submit Quote Request"}
        </Button>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          By submitting, you agree to be contacted about your enquiry. See our{" "}
          <Link href="/privacy-policy" target="_blank" className="underline underline-offset-2 hover:text-navy-900">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
