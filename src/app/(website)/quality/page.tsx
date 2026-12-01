import { BadgeCheck, Boxes, ClipboardCheck, Droplets, Eye, FileCheck2, FileText, PackageCheck, Ruler, ShieldCheck, Tag } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { FinalCta } from "@/components/home/FinalCta";
import { PageHero } from "@/components/layout/PageHero";
import { QuoteButton } from "@/components/modals/triggers";
import { CertificateCard } from "@/components/quality/CertificateCard";
import { Container, Section } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getExportCapability, getPublishedCertificates, publicExportView } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Quality & Certifications",
  description:
    "SaltTerra Global's approach to salt quality, product checks, certifications, compliance documentation and export packaging standards.",
  alternates: { canonical: "/quality" },
};

const CHECKS = [
  { icon: ClipboardCheck, title: "Specification review", text: "Each order is matched against the grade and specification agreed with the buyer." },
  { icon: Eye, title: "Visual inspection", text: "Product is inspected for colour, cleanliness and freedom from visible foreign matter." },
  { icon: Ruler, title: "Grain & size consistency", text: "Grain size and form are checked for consistency with the ordered grade." },
  { icon: Droplets, title: "Moisture & handling", text: "Attention to dry storage and handling to protect product condition before packing." },
  { icon: PackageCheck, title: "Packaging check", text: "Bags, liners, labelling and weights are checked before container loading." },
  { icon: ShieldCheck, title: "Third-party inspection", text: "Independent inspection and testing can be coordinated where a buyer requires it." },
];

const DOCUMENTS = [
  "Commercial invoice",
  "Packing list",
  "Bill of lading",
  "Certificate of origin",
  "Certificate of analysis (where applicable)",
  "Other documents as required by the destination market",
];

export default async function QualityPage() {
  const [certificates, exportCapability] = await Promise.all([getPublishedCertificates(), getExportCapability()]);
  const view = publicExportView(exportCapability);
  const packaging = [...view.packagingTypes, ...view.packagingWeights];

  return (
    <>
      <PageHero
        eyebrow="Quality & Certifications"
        title="Quality and compliance matter."
        description="Consistent product, careful packaging and complete documentation — the foundations of dependable salt supply."
        image="/images/salt-crystals.jpg"
        breadcrumbs={[{ label: "Quality & Certifications" }]}
      />

      {/* Commitment */}
      <Section>
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">Quality commitment</p>
            <h2 className="mt-4 text-[1.85rem] leading-[1.12] font-bold sm:text-4xl">Purity, integrity and consistency.</h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7">
            <p className="text-xl leading-relaxed font-medium text-navy-900 sm:text-[1.4rem] sm:leading-[1.55]">
              We are committed to supplying salt that meets the specification our buyers agree to — every order, every shipment.
            </p>
            <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">
              Quality for us covers the whole journey: the right grade from the right source, checks before packing, packaging
              that protects the product in transit, and documentation that clears customs smoothly at destination.
            </p>
          </Reveal>
        </Container>
      </Section>

      {/* Product quality checks */}
      <Section className="bg-cream">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Product quality checks"
              title="What we check before every shipment."
              description="Checks are aligned to the product grade and the buyer's agreed requirements."
            />
          </Reveal>
          <div className="mt-14 grid gap-px bg-navy-900/10 sm:grid-cols-2 lg:grid-cols-3">
            {CHECKS.map((c, i) => (
              <Reveal key={c.title} delay={(i % 3) * 0.08}>
                <div className="h-full bg-white p-7 sm:p-8">
                  <c.icon className="h-7 w-7 text-navy-700" strokeWidth={1.5} aria-hidden />
                  <h3 className="mt-6 text-lg font-bold text-navy-900">{c.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{c.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Certifications */}
      <Section id="certifications">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Certifications"
              title="Certificates and registrations."
              description={
                certificates.length > 0
                  ? "Current certificates. Select a certificate to view the document."
                  : "Verified certificates will be published here. Certificate copies relevant to your market can be shared during your enquiry."
              }
            />
          </Reveal>
          {certificates.length > 0 ? (
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {certificates.map((c, i) => (
                <Reveal as="li" key={c.id} delay={(i % 3) * 0.08}>
                  <CertificateCard certificate={c} />
                </Reveal>
              ))}
            </ul>
          ) : (
            <Reveal delay={0.1}>
              <div className="mt-10 flex flex-col gap-6 border border-dashed border-navy-900/20 bg-salt p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
                <div className="flex gap-4">
                  <BadgeCheck className="h-8 w-8 shrink-0 text-gold-600" strokeWidth={1.5} aria-hidden />
                  <p className="max-w-xl text-base leading-relaxed text-navy-900">
                    Certificate details are being prepared for publication. Please contact us for the documentation you need.
                  </p>
                </div>
                <QuoteButton variant="outline" className="shrink-0">
                  Request documentation
                </QuoteButton>
              </div>
            </Reveal>
          )}
        </Container>
      </Section>

      {/* Compliance documentation + packaging */}
      <Section className="bg-navy-900 text-white">
        <Container className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <SectionHeading
              tone="dark"
              eyebrow="Compliance documentation"
              title="Paperwork done properly."
              description="Typical export documentation coordinated for each shipment, prepared to suit the destination market."
            />
            <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
              {DOCUMENTS.map((d) => (
                <li key={d} className="flex items-center gap-3 py-3.5 text-[15px] text-white/85">
                  <FileText className="h-4.5 w-4.5 shrink-0 text-gold-500" aria-hidden />
                  {d}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <SectionHeading
              tone="dark"
              eyebrow="Packaging standards"
              title="Packed to protect, labelled to comply."
              description="Packaging is selected to protect salt from moisture and contamination during transit, and labelled to buyer and destination requirements."
            />
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Boxes, text: "Packaging matched to product grade and transit conditions" },
                { icon: Tag, text: "Labelling and marking to buyer and market requirements" },
                { icon: PackageCheck, text: "Weights and packing checked before loading" },
                { icon: FileCheck2, text: "Packing details recorded in shipment documents" },
              ].map((item) => (
                <li key={item.text} className="flex gap-3 border-t border-white/10 pt-4 text-[15px] text-white/85">
                  <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-gold-500" aria-hidden />
                  {item.text}
                </li>
              ))}
            </ul>
            {packaging.length > 0 && (
              <div className="mt-8">
                <p className="text-xs font-bold tracking-[0.18em] text-gold-300 uppercase">Available packaging</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {packaging.map((p) => (
                    <li key={p} className="rounded-[2px] border border-white/15 px-3 py-1.5 text-sm text-white">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Reveal>
        </Container>
      </Section>

      <section className="relative h-56 overflow-hidden sm:h-72" aria-hidden>
        <Image src="/images/port-wharf.jpg" alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-navy-950/30" />
      </section>

      <FinalCta />
    </>
  );
}
