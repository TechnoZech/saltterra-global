import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductEditor } from "@/components/admin/ProductEditor";
import { connectDB } from "@/lib/mongodb";
import { toProductDTO } from "@/lib/serializers";
import { Product } from "@/models/Product";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();
  await connectDB();
  const doc = await Product.findById(id).lean();
  if (!doc) notFound();
  const product = toProductDTO(doc);
  return <ProductEditor key={product.id} product={product} />;
}
