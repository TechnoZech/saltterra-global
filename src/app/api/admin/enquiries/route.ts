import type { FilterQuery } from "mongoose";
import { handle, ok } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { ENQUIRY_STATUSES } from "@/lib/constants";
import { connectDB } from "@/lib/mongodb";
import { toEnquiryDTO } from "@/lib/serializers";
import { escapeRegex } from "@/lib/utils";
import { Enquiry, type EnquiryDoc } from "@/models/Enquiry";

export const GET = handle(async (req) => {
  await requireAdminApi(req);
  await connectDB();
  const sp = new URL(req.url).searchParams;
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const pageSize = Math.min(50, Math.max(5, Number(sp.get("pageSize")) || 20));

  const filter: FilterQuery<EnquiryDoc> = {};
  const status = sp.get("status");
  if (status && (ENQUIRY_STATUSES as readonly string[]).includes(status)) filter.status = status;
  const product = sp.get("product");
  if (product) filter.productInterestedIn = product.slice(0, 160);
  const country = sp.get("country");
  if (country) filter.country = country.slice(0, 80);
  const q = sp.get("q")?.trim().slice(0, 100);
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ fullName: rx }, { companyName: rx }, { email: rx }, { enquiryId: rx }, { phone: rx }];
  }

  const [docs, total, countries, products] = await Promise.all([
    Enquiry.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
    Enquiry.countDocuments(filter),
    Enquiry.distinct("country"),
    Enquiry.distinct("productInterestedIn"),
  ]);

  return ok({
    items: docs.map(toEnquiryDTO),
    total,
    page,
    pageSize,
    pages: Math.max(1, Math.ceil(total / pageSize)),
    facets: { countries: countries.sort(), products: products.sort() },
  });
});
