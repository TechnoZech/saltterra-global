import type { AppointmentStatus, EnquiryStatus, ProductCategory } from "@/lib/constants";

export type FileRef = {
  url: string;
  key: string;
  fileName?: string;
  mimeType?: string;
  size?: number;
  alt?: string;
  uploadedAt?: string;
};

export type ProductSpecifications = {
  naclContent: string;
  purity: string;
  moisture: string;
  insolubles: string;
  grainSize: string;
  particleSizeDistribution: string;
  tabletDimensions: string;
  packagingWeight: string;
  packagingType: string;
  other: { label: string; value: string }[];
};

export type ProductDTO = {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  shortDescription: string;
  description: string;
  features: string[];
  applications: string[];
  specifications: ProductSpecifications;
  packagingOptions: string[];
  availableQuantities: string;
  images: FileRef[];
  specificationSheet: FileRef | null;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
};

/** Minimal product info used by navigation and enquiry forms. */
export type ProductSummary = Pick<ProductDTO, "id" | "name" | "slug" | "category">;

export type ExportStatistic = { value: string; label: string };

export type CompanySettingsDTO = {
  companyName: string;
  tagline: string;
  secondaryTagline: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: {
    line1: string;
    line2: string;
    city: string;
    region: string;
    state: string;
    country: string;
    mapUrl: string;
  };
  logo: FileRef | null;
  socialLinks: { linkedin: string; facebook: string; instagram: string; x: string; youtube: string };
  exportStatistics: ExportStatistic[];
  businessHours: string;
  updatedAt?: string;
};

export type CertificateDTO = {
  id: string;
  title: string;
  type: string;
  issuingAuthority: string;
  certificateNumber: string;
  issueDate: string | null;
  expiryDate: string | null;
  file: FileRef | null;
  fileUrl: string;
  fileType: "pdf" | "image" | "";
  status: "active" | "pending" | "expired";
  description: string;
  isPublished: boolean;
  displayOrder: number;
  updatedAt?: string;
};

export type ListSection = { items: string[]; isPublished: boolean };
export type TextSection = { text: string; isPublished: boolean };
export type DestinationMarket = {
  country: string;
  status: "current" | "target";
  note: string;
  isPublished: boolean;
  sortOrder: number;
};

export type ExportCapabilityDTO = {
  packagingTypes: ListSection;
  packagingWeights: ListSection;
  bulkSupply: TextSection;
  containerLoading: TextSection;
  monthlyCapacity: TextSection;
  minimumOrderQuantity: TextSection;
  shippingTerms: ListSection;
  portsOfLoading: ListSection;
  destinationMarkets: DestinationMarket[];
  shipmentImages: FileRef[];
  shipmentImagesPublished: boolean;
  isPublished: boolean;
  updatedAt?: string;
};

export type EnquiryDTO = {
  id: string;
  enquiryId: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  country: string;
  productCategory: string;
  productInterestedIn: string;
  estimatedQuantity: string;
  quantityUnit: string;
  packagingPreference: string;
  destinationPort: string;
  message: string;
  status: EnquiryStatus;
  source: string;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
};

export type AppointmentDTO = {
  id: string;
  appointmentId: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  country: string;
  preferredDate: string;
  preferredTime: string;
  timeZone: string;
  meetingType: string;
  meetingPurpose: string;
  message: string;
  status: AppointmentStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
};

export type ApiResponse<T> = { ok: true; data: T } | { ok: false; error: string; details?: Record<string, string[]> };

export type Paginated<T> = { items: T[]; total: number; page: number; pageSize: number; pages: number };
