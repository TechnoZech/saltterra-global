import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { ProductsManager } from "@/components/admin/ProductsManager";
import { AdminPageHeader } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/Button";
import { connectDB } from "@/lib/mongodb";
import { toProductDTO } from "@/lib/serializers";
import { Product } from "@/models/Product";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage() {
  await connectDB();
  const products = (await Product.find().sort({ sortOrder: 1, createdAt: 1 }).lean()).map(toProductDTO);

  return (
    <>
      <AdminPageHeader
        title="Products"
        description="Manage the public product catalogue. Use the arrows to change display order; inactive products are hidden from the website."
        actions={
          <ButtonLink href="/admin/products/new">
            <Plus className="h-4 w-4" /> Add product
          </ButtonLink>
        }
      />
      <ProductsManager initial={products} />
    </>
  );
}
