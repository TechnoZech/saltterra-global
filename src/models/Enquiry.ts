import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { ENQUIRY_SOURCES, ENQUIRY_STATUSES, QUANTITY_UNITS } from "@/lib/constants";

const EnquirySchema = new Schema(
  {
    enquiryId: { type: String, required: true, unique: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    companyName: { type: String, required: true, trim: true, maxlength: 160 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, required: true, trim: true, maxlength: 32 },
    country: { type: String, required: true, trim: true, maxlength: 80 },
    productCategory: { type: String, required: true, maxlength: 40 },
    productInterestedIn: { type: String, required: true, trim: true, maxlength: 160 },
    estimatedQuantity: { type: String, default: "", maxlength: 60 },
    quantityUnit: { type: String, enum: [...QUANTITY_UNITS, ""], default: "" },
    packagingPreference: { type: String, default: "", maxlength: 200 },
    destinationPort: { type: String, default: "", maxlength: 160 },
    message: { type: String, default: "", maxlength: 3000 },
    status: { type: String, enum: ENQUIRY_STATUSES, default: "New" },
    source: { type: String, enum: ENQUIRY_SOURCES, default: "quote-modal" },
    adminNotes: { type: String, default: "", maxlength: 5000 },
    /** Client-generated idempotency token to prevent duplicate submissions. */
    submissionToken: { type: String, select: false },
    ipHash: { type: String, select: false },
    userAgent: { type: String, select: false, maxlength: 300 },
  },
  { timestamps: true },
);

EnquirySchema.index({ status: 1, createdAt: -1 });
EnquirySchema.index({ createdAt: -1 });
EnquirySchema.index({ country: 1 });
EnquirySchema.index({ productInterestedIn: 1 });
EnquirySchema.index({ email: 1 });
EnquirySchema.index({ submissionToken: 1 }, { unique: true, sparse: true });

export type EnquiryDoc = InferSchemaType<typeof EnquirySchema> & { _id: mongoose.Types.ObjectId };

export const Enquiry: Model<EnquiryDoc> =
  (mongoose.models.Enquiry as Model<EnquiryDoc>) || mongoose.model<EnquiryDoc>("Enquiry", EnquirySchema);
