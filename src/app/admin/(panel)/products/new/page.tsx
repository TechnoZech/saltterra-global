import type { Metadata } from "next";
import { ProductEditor } from "@/components/admin/ProductEditor";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  await connectDB();
  const last = await Product.findOne().sort({ sortOrder: -1 }).select("sortOrder").lean();
  return <ProductEditor product={null} nextSortOrder={(last?.sortOrder ?? 0) + 1} />;
}
