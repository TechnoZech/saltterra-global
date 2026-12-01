import { Schema } from "mongoose";

/** Metadata for a file held in external storage. Binary data is never stored in MongoDB. */
export const FileRefSchema = new Schema(
  {
    url: { type: String, required: true },
    key: { type: String, required: true },
    fileName: { type: String, default: "" },
    mimeType: { type: String, default: "" },
    size: { type: Number, default: 0 },
    alt: { type: String, default: "" },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);
