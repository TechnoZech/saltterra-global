export const PRODUCT_CATEGORIES = [
  {
    value: "edible",
    label: "Edible Grade Salt",
    shortLabel: "Edible",
    description: "Food-grade salt for household, food service and food processing use.",
    applications: ["Home cooking", "Restaurants & food service", "Food preparation"],
    image: "/images/salt-crystals.jpg",
  },
  {
    value: "industrial",
    label: "Industrial Salt",
    shortLabel: "Industrial",
    description: "Salt grades for chemical, textile, water treatment and other industrial processes.",
    applications: ["Chemical processes", "Textile finishing", "Water purification & deicing"],
    image: "/images/salt-crust.jpg",
  },
  {
    value: "tablet",
    label: "Tablet Salt",
    shortLabel: "Tablet",
    description: "Engineered purity in compact form for consistent performance.",
    applications: ["Water softening", "Water treatment plants", "Industrial applications"],
    image: "/images/salt-pans.jpg",
  },
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]["value"];
export const PRODUCT_CATEGORY_VALUES = PRODUCT_CATEGORIES.map((c) => c.value) as [
  ProductCategory,
  ...ProductCategory[],
];

export function categoryLabel(value: string): string {
  return PRODUCT_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

/** Extra enquiry category for buyers with mixed or undecided requirements. */
export const ENQUIRY_OTHER_CATEGORY = { value: "other", label: "Multiple / Not sure yet" } as const;
export const ENQUIRY_CATEGORY_VALUES = [...PRODUCT_CATEGORY_VALUES, "other"] as [string, ...string[]];
export const ENQUIRY_OTHER_PRODUCTS = ["Multiple products", "Need guidance on the right grade"];

export const QUANTITY_UNITS = ["MT", "KG", "Containers", "Other"] as const;

export const ENQUIRY_STATUSES = [
  "New",
  "Contacted",
  "In Discussion",
  "Quoted",
  "Converted",
  "Closed",
] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const APPOINTMENT_STATUSES = [
  "New Request",
  "Contacted",
  "Confirmed",
  "Completed",
  "Cancelled",
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];
export const PENDING_APPOINTMENT_STATUSES: AppointmentStatus[] = ["New Request", "Contacted"];

export const MEETING_TYPES = ["Online Meeting", "Phone Call", "Business Discussion"] as const;

export const ENQUIRY_SOURCES = ["quote-modal", "product-page", "contact-page"] as const;

export const CERTIFICATE_STATUSES = ["active", "pending", "expired"] as const;

export const SHIPPING_TERM_OPTIONS = ["FOB", "CIF", "CFR", "CNF", "EXW", "DAP"] as const;

export const DEFAULT_TIMEZONE = "Asia/Kolkata";

export const POPULAR_TIMEZONES = [
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Muscat",
  "Asia/Kuala_Lumpur",
  "Asia/Ho_Chi_Minh",
  "Asia/Shanghai",
  "Indian/Maldives",
  "Africa/Blantyre",
  "Africa/Nairobi",
  "Africa/Johannesburg",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Los_Angeles",
  "Australia/Sydney",
];

export const MEETING_TIME_SLOTS = Array.from({ length: 48 }, (_, i) => {
  const h = String(Math.floor(i / 2)).padStart(2, "0");
  const m = i % 2 ? "30" : "00";
  return `${h}:${m}`;
});
