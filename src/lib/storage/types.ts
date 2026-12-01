export type UploadKind = "product-image" | "spec-sheet" | "certificate" | "shipment-image" | "logo";

export const UPLOAD_KINDS: UploadKind[] = ["product-image", "spec-sheet", "certificate", "shipment-image", "logo"];

export type UploadInput = {
  buffer: Buffer;
  key: string;
  mimeType: string;
  fileName: string;
};

export type UploadResult = { url: string; key: string };

/**
 * Contract every storage backend implements. To add AWS S3 (or another provider), create an
 * adapter implementing this interface and register it in `lib/storage/index.ts`.
 */
export interface StorageProvider {
  readonly name: string;
  upload(input: UploadInput): Promise<UploadResult>;
  delete(key: string): Promise<void>;
}
