import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { FileRefSchema } from "@/models/shared";

const ListSection = new Schema(
  { items: { type: [String], default: [] }, isPublished: { type: Boolean, default: false } },
  { _id: false },
);
const TextSection = new Schema(
  { text: { type: String, default: "" }, isPublished: { type: Boolean, default: false } },
  { _id: false },
);

const MarketSchema = new Schema(
  {
    country: { type: String, required: true, trim: true },
    status: { type: String, enum: ["current", "target"], default: "target" },
    note: { type: String, default: "", maxlength: 200 },
    isPublished: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false },
);

/** Singleton document holding editable export capabilities. Each section has its own visibility flag. */
const ExportCapabilitySchema = new Schema(
  {
    singleton: { type: String, default: "export", unique: true },
    packagingTypes: { type: ListSection, default: () => ({}) },
    packagingWeights: { type: ListSection, default: () => ({}) },
    bulkSupply: { type: TextSection, default: () => ({}) },
    containerLoading: { type: TextSection, default: () => ({}) },
    monthlyCapacity: { type: TextSection, default: () => ({}) },
    minimumOrderQuantity: { type: TextSection, default: () => ({}) },
    shippingTerms: { type: ListSection, default: () => ({}) },
    portsOfLoading: { type: ListSection, default: () => ({}) },
    destinationMarkets: { type: [MarketSchema], default: [] },
    shipmentImages: { type: [FileRefSchema], default: [] },
    shipmentImagesPublished: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type ExportCapabilityDoc = InferSchemaType<typeof ExportCapabilitySchema> & { _id: mongoose.Types.ObjectId };

export const ExportCapability: Model<ExportCapabilityDoc> =
  (mongoose.models.ExportCapability as Model<ExportCapabilityDoc>) ||
  mongoose.model<ExportCapabilityDoc>("ExportCapability", ExportCapabilitySchema);
