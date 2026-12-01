import "server-only";
import { DEFAULT_COMPANY, DEFAULT_EXPORT_CAPABILITY } from "@/data/company";
import { EMPTY_SPECIFICATIONS } from "@/data/products";
import type {
  AppointmentDTO,
  CertificateDTO,
  CompanySettingsDTO,
  EnquiryDTO,
  ExportCapabilityDTO,
  FileRef,
  ProductDTO,
} from "@/types";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Doc = Record<string, any>;

const iso = (d: unknown) => (d instanceof Date ? d.toISOString() : typeof d === "string" ? d : undefined);
const str = (v: unknown) => (typeof v === "string" ? v : "");

export function toFileRef(f: Doc | null | undefined): FileRef | null {
  if (!f || !f.url || !f.key) return null;
  return {
    url: f.url,
    key: f.key,
    fileName: str(f.fileName),
    mimeType: str(f.mimeType),
    size: typeof f.size === "number" ? f.size : 0,
    alt: str(f.alt),
    uploadedAt: iso(f.uploadedAt),
  };
}

const files = (list: unknown) => (Array.isArray(list) ? list.map(toFileRef).filter((f): f is FileRef => f !== null) : []);

export function toProductDTO(d: Doc): ProductDTO {
  const s = d.specifications ?? {};
  return {
    id: String(d._id),
    name: d.name,
    slug: d.slug,
    category: d.category,
    shortDescription: str(d.shortDescription),
    description: str(d.description),
    features: d.features ?? [],
    applications: d.applications ?? [],
    specifications: {
      ...EMPTY_SPECIFICATIONS,
      ...Object.fromEntries(Object.keys(EMPTY_SPECIFICATIONS).filter((k) => k !== "other").map((k) => [k, str(s[k])])),
      other: Array.isArray(s.other) ? s.other.map((o: Doc) => ({ label: str(o.label), value: str(o.value) })) : [],
    },
    packagingOptions: d.packagingOptions ?? [],
    availableQuantities: str(d.availableQuantities),
    images: files(d.images),
    specificationSheet: toFileRef(d.specificationSheet),
    isActive: Boolean(d.isActive),
    isFeatured: Boolean(d.isFeatured),
    sortOrder: d.sortOrder ?? 0,
    createdAt: iso(d.createdAt),
    updatedAt: iso(d.updatedAt),
  };
}

export function toSettingsDTO(d: Doc | null): CompanySettingsDTO {
  if (!d) return DEFAULT_COMPANY;
  return {
    companyName: d.companyName || DEFAULT_COMPANY.companyName,
    tagline: str(d.tagline),
    secondaryTagline: str(d.secondaryTagline),
    email: str(d.email),
    phone: str(d.phone),
    whatsapp: str(d.whatsapp),
    address: { ...DEFAULT_COMPANY.address, ...Object.fromEntries(Object.entries(d.address ?? {}).map(([k, v]) => [k, str(v)])) },
    logo: toFileRef(d.logo),
    socialLinks: { ...DEFAULT_COMPANY.socialLinks, ...(d.socialLinks ?? {}) },
    exportStatistics: (d.exportStatistics ?? []).map((s: Doc) => ({ value: str(s.value), label: str(s.label) })),
    businessHours: str(d.businessHours),
    updatedAt: iso(d.updatedAt),
  };
}

export function toCertificateDTO(d: Doc): CertificateDTO {
  return {
    id: String(d._id),
    title: d.title,
    type: str(d.type),
    issuingAuthority: str(d.issuingAuthority),
    certificateNumber: str(d.certificateNumber),
    issueDate: iso(d.issueDate) ?? null,
    expiryDate: iso(d.expiryDate) ?? null,
    file: toFileRef(d.file),
    fileUrl: str(d.fileUrl),
    fileType: d.fileType ?? "",
    status: d.status ?? "pending",
    description: str(d.description),
    isPublished: Boolean(d.isPublished),
    displayOrder: d.displayOrder ?? 0,
    updatedAt: iso(d.updatedAt),
  };
}

export function toExportDTO(d: Doc | null): ExportCapabilityDTO {
  if (!d) return DEFAULT_EXPORT_CAPABILITY;
  const list = (s: Doc | undefined) => ({ items: s?.items ?? [], isPublished: Boolean(s?.isPublished) });
  const text = (s: Doc | undefined) => ({ text: str(s?.text), isPublished: Boolean(s?.isPublished) });
  return {
    packagingTypes: list(d.packagingTypes),
    packagingWeights: list(d.packagingWeights),
    bulkSupply: text(d.bulkSupply),
    containerLoading: text(d.containerLoading),
    monthlyCapacity: text(d.monthlyCapacity),
    minimumOrderQuantity: text(d.minimumOrderQuantity),
    shippingTerms: list(d.shippingTerms),
    portsOfLoading: list(d.portsOfLoading),
    destinationMarkets: (d.destinationMarkets ?? []).map((m: Doc) => ({
      country: m.country,
      status: m.status === "current" ? "current" : "target",
      note: str(m.note),
      isPublished: m.isPublished !== false,
      sortOrder: m.sortOrder ?? 0,
    })),
    shipmentImages: files(d.shipmentImages),
    shipmentImagesPublished: Boolean(d.shipmentImagesPublished),
    isPublished: d.isPublished !== false,
    updatedAt: iso(d.updatedAt),
  };
}

export function toEnquiryDTO(d: Doc): EnquiryDTO {
  return {
    id: String(d._id),
    enquiryId: d.enquiryId,
    fullName: d.fullName,
    companyName: d.companyName,
    email: d.email,
    phone: d.phone,
    country: d.country,
    productCategory: d.productCategory,
    productInterestedIn: d.productInterestedIn,
    estimatedQuantity: str(d.estimatedQuantity),
    quantityUnit: str(d.quantityUnit),
    packagingPreference: str(d.packagingPreference),
    destinationPort: str(d.destinationPort),
    message: str(d.message),
    status: d.status,
    source: str(d.source),
    adminNotes: str(d.adminNotes),
    createdAt: iso(d.createdAt) ?? "",
    updatedAt: iso(d.updatedAt) ?? "",
  };
}

export function toAppointmentDTO(d: Doc): AppointmentDTO {
  return {
    id: String(d._id),
    appointmentId: d.appointmentId,
    fullName: d.fullName,
    companyName: str(d.companyName),
    email: d.email,
    phone: str(d.phone),
    country: str(d.country),
    preferredDate: str(d.preferredDate),
    preferredTime: str(d.preferredTime),
    timeZone: str(d.timeZone),
    meetingType: str(d.meetingType),
    meetingPurpose: str(d.meetingPurpose),
    message: str(d.message),
    status: d.status,
    adminNotes: str(d.adminNotes),
    createdAt: iso(d.createdAt) ?? "",
    updatedAt: iso(d.updatedAt) ?? "",
  };
}
