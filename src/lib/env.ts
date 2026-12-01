import "server-only";

function read(name: string, fallback?: string): string {
  const value = process.env[name];
  if (value === undefined || value === "") {
    if (fallback !== undefined) return fallback;
    return "";
  }
  return value;
}

function number(name: string, fallback: number): number {
  const parsed = Number(process.env[name]);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const env = {
  get siteUrl() {
    return read("NEXT_PUBLIC_SITE_URL", "http://localhost:3000").replace(/\/$/, "");
  },
  get mongodbUri() {
    return read("MONGODB_URI");
  },
  get authSecret() {
    const secret = read("AUTH_SECRET");
    if (secret.length < 32) {
      throw new Error("AUTH_SECRET must be set and at least 32 characters long.");
    }
    return secret;
  },
  get sessionTtlHours() {
    return number("SESSION_TTL_HOURS", 8);
  },
  get adminEmail() {
    return read("ADMIN_EMAIL").trim().toLowerCase();
  },
  get adminPassword() {
    return read("ADMIN_PASSWORD");
  },
  get adminName() {
    return read("ADMIN_NAME", "Administrator");
  },
  get storageProvider() {
    return read("STORAGE_PROVIDER", "local") as "local" | "cloudinary";
  },
  get localUploadDir() {
    return read("LOCAL_UPLOAD_DIR", "./storage/uploads");
  },
  get cloudinary() {
    return {
      cloudName: read("CLOUDINARY_CLOUD_NAME"),
      apiKey: read("CLOUDINARY_API_KEY"),
      apiSecret: read("CLOUDINARY_API_SECRET"),
      folder: read("CLOUDINARY_FOLDER", "saltterra"),
    };
  },
  get maxImageBytes() {
    return number("MAX_IMAGE_UPLOAD_MB", 5) * 1024 * 1024;
  },
  get maxDocumentBytes() {
    return number("MAX_DOCUMENT_UPLOAD_MB", 10) * 1024 * 1024;
  },
  get trustProxy() {
    return read("TRUST_PROXY", "true") === "true";
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
};
