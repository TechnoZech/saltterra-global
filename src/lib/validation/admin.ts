import { z } from "zod";
import { PRODUCT_CATEGORY_VALUES } from "@/lib/constants";
import { COUNTRY_SET } from "@/lib/countries";
import { emailField, fileRefSchema, optionalHttpsUrl, stringList } from "@/lib/validation/common";

export const loginSchema = z.object({
  email: emailField(),
  password: z.string().min(1, "Please enter your password").max(200),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password").max(200),
    newPassword: z.string().min(12, "Use at least 12 characters").max(200),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });

const specText = z.string().trim().max(300);

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Slug is required")
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens"),
  category: z.enum(PRODUCT_CATEGORY_VALUES, { error: "Select a category" }),
  shortDescription: z.string().trim().max(300),
  description: z.string().trim().max(5000),
  features: stringList(30),
  applications: stringList(30),
  specifications: z.object({
    naclContent: specText,
    purity: specText,
    moisture: specText,
    insolubles: specText,
    grainSize: specText,
    particleSizeDistribution: specText,
    tabletDimensions: specText,
    packagingWeight: specText,
    packagingType: specText,
    other: z
      .array(z.object({ label: z.string().trim().min(1).max(80), value: z.string().trim().min(1).max(300) }))
      .max(30),
  }),
  packagingOptions: stringList(30),
  availableQuantities: z.string().trim().max(500),
  images: z.array(fileRefSchema).max(12),
  specificationSheet: fileRefSchema.nullable(),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  sortOrder: z.number().int().min(0).max(100000),
});
export type ProductInput = z.infer<typeof productSchema>;

export const productPatchSchema = productSchema.partial();

export const reorderSchema = z.object({
  ids: z.array(z.string().regex(/^[a-f\d]{24}$/i)).min(1).max(500),
});

const optionalDate = z
  .string()
  .trim()
  .refine((v) => v === "" || !Number.isNaN(Date.parse(v)), "Invalid date")
  .nullable()
  .optional();

export const certificateSchema = z
  .object({
    title: z.string().trim().min(2, "Title is required").max(160),
    type: z.string().trim().max(80),
    issuingAuthority: z.string().trim().max(160),
    certificateNumber: z.string().trim().max(120),
    issueDate: optionalDate,
    expiryDate: optionalDate,
    file: fileRefSchema.nullable(),
    status: z.enum(["active", "pending", "expired"]),
    description: z.string().trim().max(600),
    isPublished: z.boolean(),
    displayOrder: z.number().int().min(0).max(10000),
  })
  .refine((v) => !v.isPublished || v.file, {
    path: ["isPublished"],
    message: "Upload the certificate document before publishing",
  })
  .refine((v) => !v.issueDate || !v.expiryDate || v.issueDate <= v.expiryDate, {
    path: ["expiryDate"],
    message: "Expiry date must be after the issue date",
  });
export type CertificateInput = z.infer<typeof certificateSchema>;

const listSection = z.object({ items: stringList(40), isPublished: z.boolean() });
const textSection = z.object({ text: z.string().trim().max(1000), isPublished: z.boolean() });

export const exportCapabilitySchema = z.object({
  packagingTypes: listSection,
  packagingWeights: listSection,
  bulkSupply: textSection,
  containerLoading: textSection,
  monthlyCapacity: textSection,
  minimumOrderQuantity: textSection,
  shippingTerms: listSection,
  portsOfLoading: listSection,
  destinationMarkets: z
    .array(
      z.object({
        country: z.string().trim().refine((v) => COUNTRY_SET.has(v), "Select a valid country"),
        status: z.enum(["current", "target"]),
        note: z.string().trim().max(200),
        isPublished: z.boolean(),
        sortOrder: z.number().int().min(0).max(1000),
      }),
    )
    .max(80),
  shipmentImages: z.array(fileRefSchema).max(24),
  shipmentImagesPublished: z.boolean(),
  isPublished: z.boolean(),
});
export type ExportCapabilityInput = z.infer<typeof exportCapabilitySchema>;

export const settingsSchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(200),
  secondaryTagline: z.string().trim().max(200),
  email: emailField(),
  phone: z.string().trim().min(5).max(32),
  whatsapp: z
    .string()
    .trim()
    .max(32)
    .refine((v) => v.replace(/\D/g, "").length >= 8, "Include the country code, e.g. +91 98765 43210"),
  address: z.object({
    line1: z.string().trim().max(200),
    line2: z.string().trim().max(200),
    city: z.string().trim().max(100),
    region: z.string().trim().max(100),
    state: z.string().trim().max(100),
    country: z.string().trim().max(100),
    mapUrl: optionalHttpsUrl,
  }),
  logo: fileRefSchema.nullable(),
  socialLinks: z.object({
    linkedin: optionalHttpsUrl,
    facebook: optionalHttpsUrl,
    instagram: optionalHttpsUrl,
    x: optionalHttpsUrl,
    youtube: optionalHttpsUrl,
  }),
  exportStatistics: z
    .array(z.object({ value: z.string().trim().min(1).max(20), label: z.string().trim().min(1).max(60) }))
    .max(6),
  businessHours: z.string().trim().max(200),
});
export type SettingsInput = z.infer<typeof settingsSchema>;
