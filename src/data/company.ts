import type { CompanySettingsDTO, ExportCapabilityDTO } from "@/types";

/**
 * Default company information. Used to seed CompanySettings and as a fallback when the
 * database is unreachable. The live values are editable in Admin → Settings.
 */
export const DEFAULT_COMPANY: CompanySettingsDTO = {
  companyName: "SaltTerra Global",
  tagline: "Connecting Quality Salt from India to the World.",
  secondaryTagline: "Pure Quality. Global Standards. Reliable Supply.",
  email: "Exim@saltterraglobal.com",
  phone: "+91 8320502121",
  whatsapp: "+91 8320502121",
  address: {
    line1: "No.17 Ksons Building",
    line2: "Sector 8",
    city: "Gandhidham",
    region: "Kutch",
    state: "Gujarat",
    country: "India",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=No.17+Ksons+Building+Sector+8+Gandhidham+Kutch+Gujarat",
  },
  logo: null,
  socialLinks: { linkedin: "", facebook: "", instagram: "", x: "", youtube: "" },
  exportStatistics: [
    { value: "50+", label: "Containers Shipped" },
    { value: "1,500+", label: "Metric Tonnes Exported" },
    { value: "3+", label: "Export Countries" },
  ],
  businessHours: "",
};

/** Export capabilities start empty and unpublished, except the confirmed market list. */
export const DEFAULT_EXPORT_CAPABILITY: ExportCapabilityDTO = {
  packagingTypes: { items: [], isPublished: false },
  packagingWeights: { items: [], isPublished: false },
  bulkSupply: { text: "", isPublished: false },
  containerLoading: { text: "", isPublished: false },
  monthlyCapacity: { text: "", isPublished: false },
  minimumOrderQuantity: { text: "", isPublished: false },
  shippingTerms: { items: [], isPublished: false },
  portsOfLoading: { items: [], isPublished: false },
  destinationMarkets: [
    { country: "Oman", status: "current", note: "", isPublished: true, sortOrder: 1 },
    { country: "Malaysia", status: "current", note: "", isPublished: true, sortOrder: 2 },
    { country: "Malawi", status: "current", note: "", isPublished: true, sortOrder: 3 },
    { country: "Vietnam", status: "target", note: "", isPublished: true, sortOrder: 4 },
    { country: "Maldives", status: "target", note: "", isPublished: true, sortOrder: 5 },
    { country: "China", status: "target", note: "", isPublished: true, sortOrder: 6 },
    { country: "United Arab Emirates", status: "target", note: "", isPublished: true, sortOrder: 7 },
  ],
  shipmentImages: [],
  shipmentImagesPublished: false,
  isPublished: true,
};

export function formatAddress(a: CompanySettingsDTO["address"], separator = ", ") {
  return [a.line1, a.line2, a.city, a.region, a.state, a.country].filter(Boolean).join(separator);
}
