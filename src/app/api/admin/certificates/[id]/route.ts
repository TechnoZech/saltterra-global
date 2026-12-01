import { ApiError, handle, isValidObjectId, ok, parseJson } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { connectDB } from "@/lib/mongodb";
import { revalidatePublicSite } from "@/lib/revalidate";
import { toCertificateDTO } from "@/lib/serializers";
import { deleteStoredFiles } from "@/lib/storage";
import { certificateSchema } from "@/lib/validation/admin";
import { Certificate } from "@/models/Certificate";
import { normalizeCertificate } from "@/lib/certificates";

type Ctx = { params: Promise<{ id: string }> };

async function resolveId(ctx: Ctx) {
  const { id } = await ctx.params;
  if (!isValidObjectId(id)) throw new ApiError(404, "Certificate not found.");
  return id;
}

export const PATCH = handle<Ctx>(async (req, ctx) => {
  const session = await requireAdminApi(req);
  const id = await resolveId(ctx);
  const input = await parseJson(req, certificateSchema);
  await connectDB();
  const before = await Certificate.findById(id).lean();
  if (!before) throw new ApiError(404, "Certificate not found.");
  const doc = await Certificate.findByIdAndUpdate(id, { $set: normalizeCertificate(input) }, { new: true, runValidators: true }).lean();
  if (!doc) throw new ApiError(404, "Certificate not found.");
  if (before.file?.key && before.file.key !== doc.file?.key) await deleteStoredFiles([before.file.key]);
  logger.info("Certificate updated", { certificateId: id, adminId: session.id });
  revalidatePublicSite();
  return ok(toCertificateDTO(doc));
});

export const DELETE = handle<Ctx>(async (req, ctx) => {
  const session = await requireAdminApi(req);
  const id = await resolveId(ctx);
  await connectDB();
  const doc = await Certificate.findByIdAndDelete(id).lean();
  if (!doc) throw new ApiError(404, "Certificate not found.");
  await deleteStoredFiles([doc.file?.key]);
  logger.info("Certificate deleted", { certificateId: id, adminId: session.id });
  revalidatePublicSite();
  return ok({ deleted: true });
});
