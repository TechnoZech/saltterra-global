import { ApiError, handle, isValidObjectId, ok, parseJson } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { connectDB } from "@/lib/mongodb";
import { toEnquiryDTO } from "@/lib/serializers";
import { enquiryUpdateSchema } from "@/lib/validation/enquiry";
import { Enquiry } from "@/models/Enquiry";

type Ctx = { params: Promise<{ id: string }> };

async function resolveId(ctx: Ctx) {
  const { id } = await ctx.params;
  if (!isValidObjectId(id)) throw new ApiError(404, "Enquiry not found.");
  return id;
}

export const GET = handle<Ctx>(async (req, ctx) => {
  await requireAdminApi(req);
  const id = await resolveId(ctx);
  await connectDB();
  const doc = await Enquiry.findById(id).lean();
  if (!doc) throw new ApiError(404, "Enquiry not found.");
  return ok(toEnquiryDTO(doc));
});

export const PATCH = handle<Ctx>(async (req, ctx) => {
  const session = await requireAdminApi(req);
  const id = await resolveId(ctx);
  const update = await parseJson(req, enquiryUpdateSchema);
  await connectDB();
  const doc = await Enquiry.findByIdAndUpdate(id, { $set: update }, { new: true, runValidators: true }).lean();
  if (!doc) throw new ApiError(404, "Enquiry not found.");
  logger.info("Enquiry updated", { enquiryId: doc.enquiryId, adminId: session.id, status: update.status });
  return ok(toEnquiryDTO(doc));
});

export const DELETE = handle<Ctx>(async (req, ctx) => {
  const session = await requireAdminApi(req);
  const id = await resolveId(ctx);
  await connectDB();
  const doc = await Enquiry.findByIdAndDelete(id).lean();
  if (!doc) throw new ApiError(404, "Enquiry not found.");
  logger.info("Enquiry deleted", { enquiryId: doc.enquiryId, adminId: session.id });
  return ok({ deleted: true });
});
