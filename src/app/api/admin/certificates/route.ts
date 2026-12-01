import { handle, ok, parseJson } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { normalizeCertificate } from "@/lib/certificates";
import { logger } from "@/lib/logger";
import { connectDB } from "@/lib/mongodb";
import { revalidatePublicSite } from "@/lib/revalidate";
import { toCertificateDTO } from "@/lib/serializers";
import { certificateSchema } from "@/lib/validation/admin";
import { Certificate } from "@/models/Certificate";

export const GET = handle(async (req) => {
  await requireAdminApi(req);
  await connectDB();
  const docs = await Certificate.find().sort({ displayOrder: 1, createdAt: 1 }).lean();
  return ok(docs.map(toCertificateDTO));
});

export const POST = handle(async (req) => {
  const session = await requireAdminApi(req);
  const input = await parseJson(req, certificateSchema);
  await connectDB();
  const doc = await Certificate.create(normalizeCertificate(input));
  logger.info("Certificate created", { certificateId: doc._id.toString(), adminId: session.id });
  revalidatePublicSite();
  return ok(toCertificateDTO(doc.toObject()), { status: 201 });
});
