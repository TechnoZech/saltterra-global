import type { Metadata } from "next";
import { Suspense } from "react";
import { FinalCta } from "@/components/home/FinalCta";
import { PageHero } from "@/components/layout/PageHero";
import { QuoteButton } from "@/components/modals/triggers";
import { ProductCatalog } from "@/components/products/ProductCatalog";
import { ProductCard } from "@/components/products/ProductCard";
import { Container } from "@/components/ui/Container";
import { getActiveProducts } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Salt Products — Edible, Industrial & Tablet Salt",
  description:
    "Explore edible grade salt, industrial salt and tablet salt supplied by SaltTerra Global from Kutch, Gujarat, India for international buyers.",
  alternates: { canonical: "/products" },
};

export default async function ProductsPage() {
  const products = await getActiveProducts();
  return (
    <>
      <PageHero
        eyebrow="Our Products"
        title="Salt solutions for food, industry and water treatment."
        description="Edible, industrial and tablet salt grades supplied from Kutch, Gujarat. Detailed specifications are shared on request for each grade."
        image="/images/salt-crust.jpg"
        duotone
        breadcrumbs={[{ label: "Products" }]}
      >
        <QuoteButton variant="gold" size="lg" prefill={{ source: "quote-modal" }}>
          Request a Quote
        </QuoteButton>
      </PageHero>

      <section className="bg-salt pb-20 sm:pb-24">
        <Container>
          <Suspense
            fallback={
              <ul className="grid gap-6 pt-24 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((p) => (
                  <li key={p.id}>
                    <ProductCard product={p} />
                  </li>
                ))}
              </ul>
            }
          >
            <ProductCatalog products={products} />
          </Suspense>
        </Container>
      </section>

      <FinalCta
        title="Can't find the exact grade you need?"
        text="Tell us your application, specification and destination. We will advise on the most suitable salt grade and packaging."
      />
    </>
  );
}
