import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { CERTIFICATE_STATUSES } from "@/lib/constants";
import { FileRefSchema } from "@/models/shared";

const CertificateSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    type: { type: String, default: "", trim: true, maxlength: 80 },
    issuingAuthority: { type: String, default: "", trim: true, maxlength: 160 },
    certificateNumber: { type: String, default: "", trim: true, maxlength: 120 },
    issueDate: { type: Date, default: null },
    expiryDate: { type: Date, default: null },
    file: { type: FileRefSchema, default: null },
    fileUrl: { type: String, default: "" },
    fileType: { type: String, enum: ["pdf", "image", ""], default: "" },
    status: { type: String, enum: CERTIFICATE_STATUSES, default: "pending" },
    description: { type: String, default: "", maxlength: 600 },
    isPublished: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

CertificateSchema.index({ isPublished: 1, displayOrder: 1 });

export type CertificateDoc = InferSchemaType<typeof CertificateSchema> & { _id: mongoose.Types.ObjectId };

export const Certificate: Model<CertificateDoc> =
  (mongoose.models.Certificate as Model<CertificateDoc>) ||
  mongoose.model<CertificateDoc>("Certificate", CertificateSchema);
