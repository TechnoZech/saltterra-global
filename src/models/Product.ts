import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { PRODUCT_CATEGORY_VALUES } from "@/lib/constants";
import { FileRefSchema } from "@/models/shared";

const SpecificationsSchema = new Schema(
  {
    naclContent: { type: String, default: "" },
    purity: { type: String, default: "" },
    moisture: { type: String, default: "" },
    insolubles: { type: String, default: "" },
    grainSize: { type: String, default: "" },
    particleSizeDistribution: { type: String, default: "" },
    tabletDimensions: { type: String, default: "" },
    packagingWeight: { type: String, default: "" },
    packagingType: { type: String, default: "" },
    other: { type: [{ label: String, value: String, _id: false }], default: [] },
  },
  { _id: false },
);

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, required: true, enum: PRODUCT_CATEGORY_VALUES },
    shortDescription: { type: String, default: "", maxlength: 300 },
    description: { type: String, default: "", maxlength: 5000 },
    features: { type: [String], default: [] },
    applications: { type: [String], default: [] },
    specifications: { type: SpecificationsSchema, default: () => ({}) },
    packagingOptions: { type: [String], default: [] },
    availableQuantities: { type: String, default: "" },
    images: { type: [FileRefSchema], default: [] },
    specificationSheet: { type: FileRefSchema, default: null },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

ProductSchema.index({ category: 1, isActive: 1, sortOrder: 1 });
ProductSchema.index({ isFeatured: 1, isActive: 1 });

export type ProductDoc = InferSchemaType<typeof ProductSchema> & { _id: mongoose.Types.ObjectId };

export const Product: Model<ProductDoc> =
  (mongoose.models.Product as Model<ProductDoc>) || mongoose.model<ProductDoc>("Product", ProductSchema);
