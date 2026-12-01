import { Check, Download, FileText, MessageCircle, Package, Scale } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FinalCta } from "@/components/home/FinalCta";
import { PageHero } from "@/components/layout/PageHero";
import { QuoteButton } from "@/components/modals/triggers";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductGallery } from "@/components/products/ProductGallery";
import { Container, Section } from "@/components/ui/Container";
import { categoryLabel } from "@/lib/constants";
import { getActiveProducts, getCompanySettings, getProductBySlug } from "@/lib/queries";
import { formatBytes } from "@/lib/utils";
import { whatsappUrl } from "@/lib/whatsapp";
import type { ProductSpecifications } from "@/types";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const products = await getActiveProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const category = categoryLabel(product.category);
  const title = product.name === category ? `${product.name} Supplier` : `${product.name} — ${category}`;
  return {
    title,
    description: `${product.shortDescription} Supplied by SaltTerra Global from Kutch, Gujarat, India.`,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title,
      description: product.shortDescription,
      images: product.images[0]?.url ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

const SPEC_LABELS: [keyof Omit<ProductSpecifications, "other">, string][] = [
  ["naclContent", "NaCl content"],
  ["purity", "Purity"],
  ["moisture", "Moisture"],
  ["insolubles", "Insolubles"],
  ["grainSize", "Grain size"],
  ["particleSizeDistribution", "Particle size distribution"],
  ["tabletDimensions", "Tablet dimensions"],
  ["packagingWeight", "Packaging weight"],
  ["packagingType", "Packaging type"],
];

export default async function ProductDetailPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const [product, products, settings] = await Promise.all([getProductBySlug(slug), getActiveProducts(), getCompanySettings()]);
  if (!product) notFound();

  const specRows = [
    ...SPEC_LABELS.map(([key, label]) => ({ label, value: product.specifications[key]?.trim() ?? "" })),
    ...product.specifications.other.map((o) => ({ label: o.label.trim(), value: o.value.trim() })),
  ].filter((r) => r.label && r.value);

  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3);
  const category = categoryLabel(product.category);
  const sheet = product.specificationSheet;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const waLink = whatsappUrl(
    settings.whatsapp,
    `Hello SaltTerra Global, I would like to enquire about ${product.name} (${category}).`,
  );

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || product.shortDescription,
    category,
    url: `${siteUrl}/products/${product.slug}`,
    image: product.images.length ? product.images.map((i) => (i.url.startsWith("http") ? i.url : `${siteUrl}${i.url}`)) : undefined,
    brand: { "@type": "Brand", name: settings.companyName },
    additionalProperty: specRows.length
      ? specRows.map((r) => ({ "@type": "PropertyValue", name: r.label, value: r.value }))
      : undefined,
  };

  return (
    <>
      <PageHero
        eyebrow={category}
        title={product.name}
        description={product.shortDescription}
        breadcrumbs={[
          { href: "/products", label: "Products" },
          ...(product.name !== category ? [{ href: `/products?category=${product.category}`, label: category }] : []),
          { label: product.name },
        ]}
      />

      <Section className="pt-12 sm:pt-16 lg:pt-20">
        <Container className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <ProductGallery product={product} />
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-600 uppercase">Product overview</p>
            <p className="mt-4 text-lg leading-relaxed text-navy-900">{product.description || product.shortDescription}</p>

            <div className="mt-10 grid gap-10 sm:grid-cols-2">
              {product.features.length > 0 && (
                <div>
                  <h2 className="text-sm font-bold tracking-[0.12em] text-navy-900 uppercase">Features</h2>
                  <ul className="mt-4 space-y-3">
                    {product.features.map((f) => (
                      <li key={f} className="flex gap-3 text-[15px] text-ink">
                        <Check className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-600" aria-hidden />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {product.applications.length > 0 && (
                <div>
                  <h2 className="text-sm font-bold tracking-[0.12em] text-navy-900 uppercase">Applications</h2>
                  <ul className="mt-4 space-y-3">
                    {product.applications.map((a) => (
                      <li key={a} className="flex gap-3 text-[15px] text-ink">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-navy-700" aria-hidden />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-10 border border-navy-900/10 bg-cream p-6 sm:p-7">
              <p className="text-base font-bold text-navy-900">Interested in {product.name}?</p>
              <p className="mt-1.5 text-sm text-muted">
                Share your quantity, packaging and destination, and we will respond with suitable options.
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <QuoteButton
                  variant="primary"
                  size="lg"
                  prefill={{ category: product.category, product: product.name, source: "product-page" }}
                  className="w-full sm:w-auto"
                >
                  Request a Quote
                </QuoteButton>
                {sheet?.url && (
                  <a
                    href={sheet.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[3px] border border-navy-900/20 bg-white px-5 text-[15px] font-semibold text-navy-900 transition-colors hover:border-navy-900 sm:w-auto"
                  >
                    <Download className="h-4 w-4" aria-hidden /> Download Specification Sheet
                  </a>
                )}
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[3px] px-4 text-[15px] font-semibold text-navy-900 hover:bg-white sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4 text-[#1f8f4e]" aria-hidden /> Ask on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Specifications, packaging, quantities */}
      <Section className="bg-cream">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">Specifications</h2>
            {specRows.length > 0 ? (
              <dl className="mt-6 divide-y divide-navy-900/10 border-y border-navy-900/10 bg-white">
                {specRows.map((r) => (
                  <div key={r.label} className="grid gap-1 px-5 py-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-6">
                    <dt className="text-sm font-medium text-muted">{r.label}</dt>
                    <dd className="text-[15px] font-semibold text-navy-900">{r.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <div className="mt-6 flex flex-col gap-5 border border-navy-900/10 bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                <div className="flex gap-4">
                  <FileText className="h-7 w-7 shrink-0 text-gold-600" strokeWidth={1.5} aria-hidden />
                  <div>
                    <p className="text-base font-semibold text-navy-900">Contact us for detailed specifications.</p>
                    <p className="mt-1 text-sm text-muted">We share verified specifications for each grade on request.</p>
                  </div>
                </div>
                <QuoteButton
                  variant="outline"
                  prefill={{ category: product.category, product: product.name, source: "product-page" }}
                  className="shrink-0"
                >
                  Request specifications
                </QuoteButton>
              </div>
            )}
            {sheet?.url && (
              <a
                href={sheet.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-navy-800 hover:text-navy-950"
              >
                <Download className="h-4 w-4" aria-hidden />
                Download specification sheet{sheet.size ? ` (PDF, ${formatBytes(sheet.size)})` : ""}
              </a>
            )}
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="border border-navy-900/10 bg-white p-6 sm:p-7">
              <h2 className="flex items-center gap-2.5 text-lg font-bold text-navy-900">
                <Package className="h-5 w-5 text-gold-600" aria-hidden /> Packaging options
              </h2>
              {product.packagingOptions.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {product.packagingOptions.map((p) => (
                    <li key={p} className="rounded-[2px] border border-navy-900/10 bg-salt px-3 py-1.5 text-sm text-navy-900">
                      {p}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-[15px] text-muted">Packaging can be discussed to suit your requirements.</p>
              )}
            </div>
            <div className="border border-navy-900/10 bg-white p-6 sm:p-7">
              <h2 className="flex items-center gap-2.5 text-lg font-bold text-navy-900">
                <Scale className="h-5 w-5 text-gold-600" aria-hidden /> Available quantities
              </h2>
              <p className="mt-3 text-[15px] text-muted">
                {product.availableQuantities || "Please share your required quantity in your enquiry."}
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {related.length > 0 && (
        <Section>
          <Container>
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">More {category.toLowerCase()}</h2>
              <Link href={`/products?category=${product.category}`} className="text-sm font-semibold text-navy-800 hover:text-navy-950">
                View all
              </Link>
            </div>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}

      <FinalCta />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
