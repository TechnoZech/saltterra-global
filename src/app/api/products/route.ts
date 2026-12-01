import { handle, ok } from "@/lib/api";
import { getActiveProducts } from "@/lib/queries";

export const revalidate = 300;

/** Public product catalogue (active products only). */
export const GET = handle(async () => {
  const products = await getActiveProducts();
  return ok(products);
});
