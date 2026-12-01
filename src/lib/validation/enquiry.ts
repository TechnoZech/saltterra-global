import { z } from "zod";
import { ENQUIRY_CATEGORY_VALUES, ENQUIRY_SOURCES, ENQUIRY_STATUSES, QUANTITY_UNITS } from "@/lib/constants";
import { COUNTRY_SET } from "@/lib/countries";
import { emailField, isValidPhone, optionalText } from "@/lib/validation/common";

export const enquiryFormSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  companyName: z.string().trim().min(2, "Please enter your company name").max(160),
  email: emailField("Enter a valid business email address"),
  phone: z.string().trim().min(1, "Please enter a phone or WhatsApp number").refine(isValidPhone, "Enter a valid phone number with country code"),
  country: z
    .string()
    .trim()
    .min(1, "Please select your country")
    .refine((v) => COUNTRY_SET.has(v), "Please select your country"),
  productCategory: z.enum(ENQUIRY_CATEGORY_VALUES, { error: "Please select a product category" }),
  productInterestedIn: z.string().trim().min(1, "Please select a product").max(160),
  estimatedQuantity: optionalText(60),
  quantityUnit: z.enum([...QUANTITY_UNITS, ""]).optional(),
  packagingPreference: optionalText(200),
  destinationPort: optionalText(160),
  message: optionalText(3000),
});

export type EnquiryFormValues = z.infer<typeof enquiryFormSchema>;

/** Payload accepted by POST /api/enquiries (form values + anti-spam metadata). */
export const enquirySubmissionSchema = enquiryFormSchema.extend({
  source: z.enum(ENQUIRY_SOURCES).optional(),
  submissionToken: z.uuid().optional(),
  website: z.string().max(200).optional(),
  startedAt: z.number().int().optional(),
});

export const enquiryUpdateSchema = z
  .object({
    status: z.enum(ENQUIRY_STATUSES).optional(),
    adminNotes: z.string().max(5000).optional(),
  })
  .refine((v) => v.status !== undefined || v.adminNotes !== undefined, "Nothing to update");
