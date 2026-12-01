import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { APPOINTMENT_STATUSES, MEETING_TYPES } from "@/lib/constants";

const AppointmentSchema = new Schema(
  {
    appointmentId: { type: String, required: true, unique: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    companyName: { type: String, default: "", trim: true, maxlength: 160 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, default: "", trim: true, maxlength: 32 },
    country: { type: String, default: "", trim: true, maxlength: 80 },
    /** Calendar date in YYYY-MM-DD, interpreted in `timeZone`. */
    preferredDate: { type: String, default: "" },
    /** 24h time HH:mm, interpreted in `timeZone`. */
    preferredTime: { type: String, default: "" },
    timeZone: { type: String, default: "Asia/Kolkata" },
    meetingType: { type: String, enum: [...MEETING_TYPES, ""], default: "" },
    meetingPurpose: { type: String, default: "", maxlength: 300 },
    message: { type: String, default: "", maxlength: 3000 },
    status: { type: String, enum: APPOINTMENT_STATUSES, default: "New Request" },
    adminNotes: { type: String, default: "", maxlength: 5000 },
    submissionToken: { type: String, select: false },
    ipHash: { type: String, select: false },
    userAgent: { type: String, select: false, maxlength: 300 },
  },
  { timestamps: true },
);

AppointmentSchema.index({ status: 1, createdAt: -1 });
AppointmentSchema.index({ createdAt: -1 });
AppointmentSchema.index({ preferredDate: 1 });
AppointmentSchema.index({ email: 1 });
AppointmentSchema.index({ submissionToken: 1 }, { unique: true, sparse: true });

export type AppointmentDoc = InferSchemaType<typeof AppointmentSchema> & { _id: mongoose.Types.ObjectId };

export const Appointment: Model<AppointmentDoc> =
  (mongoose.models.Appointment as Model<AppointmentDoc>) ||
  mongoose.model<AppointmentDoc>("Appointment", AppointmentSchema);
