import type { ProductDTO, ProductSpecifications } from "@/types";

export const EMPTY_SPECIFICATIONS: ProductSpecifications = {
  naclContent: "",
  purity: "",
  moisture: "",
  insolubles: "",
  grainSize: "",
  particleSizeDistribution: "",
  tabletDimensions: "",
  packagingWeight: "",
  packagingType: "",
  other: [],
};

type Seed = Pick<
  ProductDTO,
  "name" | "slug" | "category" | "shortDescription" | "description" | "features" | "applications" | "isFeatured"
>;

/**
 * Initial product catalogue. Technical specifications, packaging and quantities are intentionally
 * empty — they are added from Admin → Products once verified specification sheets are available.
 */
const SEED: Seed[] = [
  {
    name: "Free Flow Salt",
    slug: "free-flow-salt",
    category: "edible",
    shortDescription: "Edible salt with anti-caking properties for smooth, consistent flow.",
    description:
      "Free Flow Salt is an edible grade salt treated for anti-caking properties, giving it smooth flow characteristics suited to everyday kitchen use and food service operations.",
    features: ["Anti-caking properties", "Smooth flow characteristics"],
    applications: ["Home cooking", "Restaurants", "Food services"],
    isFeatured: true,
  },
  {
    name: "Refined Iodized Salt",
    slug: "refined-iodized-salt",
    category: "edible",
    shortDescription: "Refined, iodine-fortified salt for daily cooking and food preparation.",
    description:
      "Refined Iodized Salt is an iodine-fortified edible salt intended for daily cooking and general food preparation.",
    features: ["Iodine-fortified salt"],
    applications: ["Daily cooking", "Food preparation"],
    isFeatured: true,
  },
  {
    name: "Common Iodized Salt",
    slug: "common-iodized-salt",
    category: "edible",
    shortDescription: "General-purpose iodized salt with balanced iodine content.",
    description: "Common Iodized Salt offers balanced iodine content for general-purpose cooking.",
    features: ["Balanced iodine content"],
    applications: ["General-purpose cooking"],
    isFeatured: false,
  },
  {
    name: "Crystal Salt",
    slug: "edible-crystal-salt",
    category: "edible",
    shortDescription: "Minimally processed crystal salt with natural mineral content.",
    description:
      "Edible Crystal Salt is minimally processed and retains its natural mineral content, making it suitable for culinary and rustic seasoning applications.",
    features: ["Minimally processed", "Natural mineral content"],
    applications: ["Culinary seasoning", "Rustic seasoning"],
    isFeatured: false,
  },
  {
    name: "Refined Salt",
    slug: "industrial-refined-salt",
    category: "industrial",
    shortDescription: "High-purity, finely milled salt for processing and treatment applications.",
    description:
      "Industrial Refined Salt is a high-purity, finely milled grade used across food processing, textile finishing and water purification applications.",
    features: ["High purity", "Finely milled"],
    applications: ["Food processing", "Textile finishing", "Water purification"],
    isFeatured: true,
  },
  {
    name: "Crystal Salt",
    slug: "industrial-crystal-salt",
    category: "industrial",
    shortDescription: "Large, dense, high-purity crystals for softening, deicing and chemical use.",
    description:
      "Industrial Crystal Salt consists of large, dense, high-purity crystals suited to water softening, deicing and chemical processes.",
    features: ["Large, dense crystals", "High purity"],
    applications: ["Water softening", "Deicing", "Chemical processes"],
    isFeatured: false,
  },
  {
    name: "Raw Industrial Salt",
    slug: "raw-industrial-salt",
    category: "industrial",
    shortDescription: "Naturally coarse, minimally processed salt for bulk non-food industrial use.",
    description:
      "Raw Industrial Salt is naturally coarse and minimally processed, intended for bulk non-food industrial applications.",
    features: ["Naturally coarse", "Minimally processed"],
    applications: ["Bulk non-food industrial applications"],
    isFeatured: false,
  },
  {
    name: "Dust Powder",
    slug: "salt-dust-powder",
    category: "industrial",
    shortDescription: "Extra-fine salt powder for chemical formulations and specialised manufacturing.",
    description:
      "Salt Dust Powder is an extra-fine powder grade used in chemical formulations and specialised manufacturing processes.",
    features: ["Extra-fine powder"],
    applications: ["Chemical formulations", "Specialised manufacturing"],
    isFeatured: false,
  },
  {
    name: "Tablet Salt",
    slug: "tablet-salt",
    category: "tablet",
    shortDescription: "Engineered purity in compact form for consistent performance.",
    description:
      "High-purity tablet salt with uniform composition and low insolubles, designed for consistent performance in water softening systems, water treatment plants and industrial applications.",
    features: ["High purity", "Uniform composition", "Low insolubles"],
    applications: ["Water softening", "Water treatment plants", "Industrial applications"],
    isFeatured: true,
  },
];

export const DEFAULT_PRODUCTS: ProductDTO[] = SEED.map((p, i) => ({
  ...p,
  id: p.slug,
  specifications: { ...EMPTY_SPECIFICATIONS, other: [] },
  packagingOptions: [],
  availableQuantities: "",
  images: [],
  specificationSheet: null,
  isActive: true,
  sortOrder: i + 1,
}));
