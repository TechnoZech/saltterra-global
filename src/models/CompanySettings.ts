import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { FileRefSchema } from "@/models/shared";

const CompanySettingsSchema = new Schema(
  {
    singleton: { type: String, default: "company", unique: true },
    companyName: { type: String, required: true, trim: true },
    tagline: { type: String, default: "" },
    secondaryTagline: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    address: {
      line1: { type: String, default: "" },
      line2: { type: String, default: "" },
      city: { type: String, default: "" },
      region: { type: String, default: "" },
      state: { type: String, default: "" },
      country: { type: String, default: "" },
      mapUrl: { type: String, default: "" },
    },
    logo: { type: FileRefSchema, default: null },
    socialLinks: {
      linkedin: { type: String, default: "" },
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      x: { type: String, default: "" },
      youtube: { type: String, default: "" },
    },
    exportStatistics: {
      type: [{ value: String, label: String, _id: false }],
      default: [],
    },
    businessHours: { type: String, default: "" },
  },
  { timestamps: true },
);

export type CompanySettingsDoc = InferSchemaType<typeof CompanySettingsSchema> & { _id: mongoose.Types.ObjectId };

export const CompanySettings: Model<CompanySettingsDoc> =
  (mongoose.models.CompanySettings as Model<CompanySettingsDoc>) ||
  mongoose.model<CompanySettingsDoc>("CompanySettings", CompanySettingsSchema);
