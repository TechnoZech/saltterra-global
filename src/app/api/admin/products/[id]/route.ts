import { ApiError, handle, isValidObjectId, ok, parseJson } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { connectDB } from "@/lib/mongodb";
import { revalidatePublicSite } from "@/lib/revalidate";
import { toFileRef, toProductDTO } from "@/lib/serializers";
import { deleteStoredFiles, removedKeys } from "@/lib/storage";
import { productPatchSchema } from "@/lib/validation/admin";
import { Product } from "@/models/Product";
import type { FileRef } from "@/types";

type Ctx = { params: Promise<{ id: string }> };

async function resolveId(ctx: Ctx) {
  const { id } = await ctx.params;
  if (!isValidObjectId(id)) throw new ApiError(404, "Product not found.");
  return id;
}

export const GET = handle<Ctx>(async (req, ctx) => {
  await requireAdminApi(req);
  const id = await resolveId(ctx);
  await connectDB();
  const doc = await Product.findById(id).lean();
  if (!doc) throw new ApiError(404, "Product not found.");
  return ok(toProductDTO(doc));
});

export const PATCH = handle<Ctx>(async (req, ctx) => {
  const session = await requireAdminApi(req);
  const id = await resolveId(ctx);
  const input = await parseJson(req, productPatchSchema);
  await connectDB();

  const before = await Product.findById(id).lean();
  if (!before) throw new ApiError(404, "Product not found.");

  const doc = await Product.findByIdAndUpdate(id, { $set: input }, { new: true, runValidators: true }).lean();
  if (!doc) throw new ApiError(404, "Product not found.");

  const oldFiles: (FileRef | null)[] = [...(before.images ?? []).map(toFileRef), toFileRef(before.specificationSheet)];
  const newFiles: (FileRef | null)[] = [...(doc.images ?? []).map(toFileRef), toFileRef(doc.specificationSheet)];
  await deleteStoredFiles(removedKeys(oldFiles, newFiles));

  logger.info("Product updated", { productId: id, adminId: session.id });
  revalidatePublicSite();
  return ok(toProductDTO(doc));
});

export const DELETE = handle<Ctx>(async (req, ctx) => {
  const session = await requireAdminApi(req);
  const id = await resolveId(ctx);
  await connectDB();
  const doc = await Product.findByIdAndDelete(id).lean();
  if (!doc) throw new ApiError(404, "Product not found.");
  await deleteStoredFiles([...(doc.images ?? []).map((f) => f.key), doc.specificationSheet?.key]);
  logger.info("Product deleted", { productId: id, adminId: session.id });
  revalidatePublicSite();
  return ok({ deleted: true });
});
