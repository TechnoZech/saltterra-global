import "server-only";
import { cache } from "react";
import { DEFAULT_COMPANY, DEFAULT_EXPORT_CAPABILITY } from "@/data/company";
import { DEFAULT_PRODUCTS } from "@/data/products";
import { logger } from "@/lib/logger";
import { connectDB } from "@/lib/mongodb";
import { toCertificateDTO, toExportDTO, toProductDTO, toSettingsDTO } from "@/lib/serializers";
import { Certificate } from "@/models/Certificate";
import { CompanySettings } from "@/models/CompanySettings";
import { ExportCapability } from "@/models/ExportCapability";
import { Product } from "@/models/Product";
import type { CertificateDTO, CompanySettingsDTO, ExportCapabilityDTO, ProductDTO, ProductSummary } from "@/types";

/*
 * Read-only data access for public pages. Each query falls back to safe defaults if the
 * database is unreachable so the marketing site stays online; it never invents data.
 */

export const getCompanySettings = cache(async (): Promise<CompanySettingsDTO> => {
  try {
    await connectDB();
    const doc = await CompanySettings.findOne({ singleton: "company" }).lean();
    return toSettingsDTO(doc);
  } catch (err) {
    logger.warn("Falling back to default company settings", { err });
    return DEFAULT_COMPANY;
  }
});

export const getActiveProducts = cache(async (): Promise<ProductDTO[]> => {
  try {
    await connectDB();
    const docs = await Product.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }).lean();
    return docs.map(toProductDTO);
  } catch (err) {
    logger.warn("Falling back to default product catalogue", { err });
    return DEFAULT_PRODUCTS;
  }
});

export const getProductSummaries = cache(async (): Promise<ProductSummary[]> => {
  const products = await getActiveProducts();
  return products.map(({ id, name, slug, category }) => ({ id, name, slug, category }));
});

export const getProductBySlug = cache(async (slug: string): Promise<ProductDTO | null> => {
  const products = await getActiveProducts();
  return products.find((p) => p.slug === slug) ?? null;
});

export const getPublishedCertificates = cache(async (): Promise<CertificateDTO[]> => {
  try {
    await connectDB();
    const docs = await Certificate.find({ isPublished: true, "file.url": { $exists: true } })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();
    return docs.map(toCertificateDTO);
  } catch (err) {
    logger.warn("Could not load certificates", { err });
    return [];
  }
});

export const getExportCapability = cache(async (): Promise<ExportCapabilityDTO> => {
  try {
    await connectDB();
    const doc = await ExportCapability.findOne({ singleton: "export" }).lean();
    return toExportDTO(doc);
  } catch (err) {
    logger.warn("Falling back to default export capability", { err });
    return DEFAULT_EXPORT_CAPABILITY;
  }
});

/** Strips unpublished sections so pages can render whatever remains without extra checks. */
export function publicExportView(e: ExportCapabilityDTO) {
  const list = (s: { items: string[]; isPublished: boolean }) => (e.isPublished && s.isPublished ? s.items : []);
  const text = (s: { text: string; isPublished: boolean }) => (e.isPublished && s.isPublished ? s.text.trim() : "");
  const markets = e.destinationMarkets.filter((m) => m.isPublished).sort((a, b) => a.sortOrder - b.sortOrder);
  return {
    packagingTypes: list(e.packagingTypes),
    packagingWeights: list(e.packagingWeights),
    bulkSupply: text(e.bulkSupply),
    containerLoading: text(e.containerLoading),
    monthlyCapacity: text(e.monthlyCapacity),
    minimumOrderQuantity: text(e.minimumOrderQuantity),
    shippingTerms: list(e.shippingTerms),
    portsOfLoading: list(e.portsOfLoading),
    currentMarkets: markets.filter((m) => m.status === "current"),
    targetMarkets: markets.filter((m) => m.status === "target"),
    shipmentImages: e.isPublished && e.shipmentImagesPublished ? e.shipmentImages : [],
  };
}
export type PublicExportView = ReturnType<typeof publicExportView>;
