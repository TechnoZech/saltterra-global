import { handle, ok, parseJson } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { connectDB } from "@/lib/mongodb";
import { revalidatePublicSite } from "@/lib/revalidate";
import { toProductDTO } from "@/lib/serializers";
import { productSchema } from "@/lib/validation/admin";
import { Product } from "@/models/Product";

export const GET = handle(async (req) => {
  await requireAdminApi(req);
  await connectDB();
  const docs = await Product.find().sort({ sortOrder: 1, createdAt: 1 }).lean();
  return ok(docs.map(toProductDTO));
});

export const POST = handle(async (req) => {
  const session = await requireAdminApi(req);
  const input = await parseJson(req, productSchema);
  await connectDB();
  const doc = await Product.create(input);
  logger.info("Product created", { productId: doc._id.toString(), adminId: session.id });
  revalidatePublicSite();
  return ok(toProductDTO(doc.toObject()), { status: 201 });
});
