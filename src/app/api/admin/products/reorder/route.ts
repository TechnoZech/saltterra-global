import { handle, ok, parseJson } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { revalidatePublicSite } from "@/lib/revalidate";
import { reorderSchema } from "@/lib/validation/admin";
import { Product } from "@/models/Product";

/** Persists a new display order: the position in `ids` becomes each product's sortOrder. */
export const POST = handle(async (req) => {
  await requireAdminApi(req);
  const { ids } = await parseJson(req, reorderSchema);
  await connectDB();
  await Product.bulkWrite(
    ids.map((id, index) => ({ updateOne: { filter: { _id: id }, update: { $set: { sortOrder: index + 1 } } } })),
  );
  revalidatePublicSite();
  return ok({ reordered: ids.length });
});
