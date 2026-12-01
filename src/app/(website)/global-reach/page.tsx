import { Anchor, Boxes, Container as ContainerIcon, FileText, Gauge, MapPin, Package, Scale, Ship, Truck, Weight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { MarketLists } from "@/components/global/MarketLists";
import { WorldMap } from "@/components/global/WorldMap";
import { FinalCta } from "@/components/home/FinalCta";
import { PageHero } from "@/components/layout/PageHero";
import { QuoteButton } from "@/components/modals/triggers";
import { Container, Section } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getExportCapability, publicExportView } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Global Reach — Salt Export from Kutch, India",
  description:
    "SaltTerra Global exports salt from Kutch, Gujarat to international markets, with export coordination, packaging and container loading for each shipment.",
  alternates: { canonical: "/global-reach" },
};

const COORDINATION = [
  {
    icon: FileText,
    title: "Export coordination",
    text: "A single point of contact for each order — specification, pricing, documentation and shipment scheduling.",
  },
  {
    icon: Package,
    title: "Packaging",
    text: "Packaging and labelling arranged to the buyer's requirements and the destination market's norms.",
  },
  {
    icon: ContainerIcon,
    title: "Container loading",
    text: "Container stuffing coordinated at the port of loading, with care taken to protect product and packaging.",
  },
  {
    icon: Ship,
    title: "International shipment",
    text: "Shipment coordinated with logistics partners, with documentation and updates shared through to arrival.",
  },
];

export default async function GlobalReachPage() {
  const view = publicExportView(await getExportCapability());

  const listCards = [
    { icon: Package, title: "Packaging types", items: view.packagingTypes },
    { icon: Weight, title: "Packaging weights", items: view.packagingWeights },
    { icon: Truck, title: "Shipping terms", items: view.shippingTerms },
    { icon: Anchor, title: "Ports of loading", items: view.portsOfLoading },
  ].filter((c) => c.items.length > 0);

  const textCards = [
    { icon: Boxes, title: "Bulk supply", text: view.bulkSupply },
    { icon: ContainerIcon, title: "Container loading", text: view.containerLoading },
    { icon: Gauge, title: "Monthly supply capacity", text: view.monthlyCapacity },
    { icon: Scale, title: "Minimum order quantity", text: view.minimumOrderQuantity },
  ].filter((c) => c.text);

  const hasCapabilities = listCards.length + textCards.length > 0;

  return (
    <>
      <PageHero
        eyebrow="Global Reach"
        title="From Kutch to global markets."
        description="Salt sourced in Gujarat, India, and coordinated through to buyers across the Middle East, Asia and Africa."
        image="/images/container-ship.jpg"
        breadcrumbs={[{ label: "Global Reach" }]}
      />

      {/* India hub */}
      <Section>
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <SectionHeading
              eyebrow="Our sourcing hub"
              title="India — rooted in Kutch, Gujarat."
              description="Gujarat is India's leading salt-producing state, and the Kutch region sits at the centre of that heritage. Being based in Gandhidham keeps us close to the region's salt works."
            />
            <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
              The Kutch region is also home to major cargo ports, including Deendayal Port (Kandla) and Mundra, making it a
              natural base for salt exports.
            </p>
            <p className="mt-8 inline-flex items-center gap-2 text-[15px] font-semibold text-navy-900">
              <MapPin className="h-4.5 w-4.5 text-gold-600" aria-hidden /> Gandhidham, Kutch, Gujarat, India
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src="/images/hero-kutch.jpg"
                alt="Salt flats in the Kutch region of Gujarat"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* Map + markets */}
      <Section className="relative overflow-hidden bg-navy-900 text-white">
        <Container>
          <Reveal>
            <SectionHeading
              tone="dark"
              eyebrow="Export destinations"
              title="Where our salt travels."
              description="Confirmed export destinations are shown in gold. Target markets — where we are actively developing relationships — are shown separately."
            />
          </Reveal>
          <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:items-center">
            <Reveal className="-mx-5 sm:mx-0">
              <WorldMap markets={[...view.currentMarkets, ...view.targetMarkets]} tone="dark" viewBox="182 30 142 90" />
            </Reveal>
            <Reveal delay={0.1}>
              <MarketLists current={view.currentMarkets} target={view.targetMarkets} tone="dark" className="sm:grid-cols-2 lg:grid-cols-1" />
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* Coordination */}
      <Section className="bg-cream">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="How we deliver"
              title="Export coordination, end to end."
              description="We manage the details that make international salt supply dependable."
            />
          </Reveal>
          <div className="mt-14 grid gap-px bg-navy-900/10 sm:grid-cols-2 lg:grid-cols-4">
            {COORDINATION.map((c, i) => (
              <Reveal key={c.title} delay={i * 0.08}>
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

      {/* Export capabilities (admin-published only) */}
      <Section>
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Export capabilities"
              title="Supply details."
              description={
                hasCapabilities
                  ? "Current packaging, logistics and supply information. Contact us for details specific to your order."
                  : undefined
              }
            />
          </Reveal>
          {hasCapabilities ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {textCards.map((c) => (
                <Reveal key={c.title} className="border border-navy-900/10 bg-white p-6">
                  <c.icon className="h-6 w-6 text-gold-600" strokeWidth={1.6} aria-hidden />
                  <h3 className="mt-5 text-sm font-bold tracking-[0.1em] text-muted uppercase">{c.title}</h3>
                  <p className="mt-2 text-lg font-semibold whitespace-pre-line text-navy-900">{c.text}</p>
                </Reveal>
              ))}
              {listCards.map((c) => (
                <Reveal key={c.title} className="border border-navy-900/10 bg-white p-6">
                  <c.icon className="h-6 w-6 text-gold-600" strokeWidth={1.6} aria-hidden />
                  <h3 className="mt-5 text-sm font-bold tracking-[0.1em] text-muted uppercase">{c.title}</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {c.items.map((item) => (
                      <li key={item} className="rounded-[2px] bg-mist px-2.5 py-1 text-sm font-medium text-navy-900">
                        {item}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal delay={0.1}>
              <div className="mt-10 flex flex-col gap-6 border border-navy-900/10 bg-cream p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
                <p className="max-w-2xl text-base leading-relaxed text-navy-900 sm:text-lg">
                  Packaging types, order quantities, shipping terms and ports of loading are confirmed for each order. Share your
                  requirements and we will provide the details for your shipment.
                </p>
                <QuoteButton variant="primary" size="lg" className="shrink-0">
                  Discuss your shipment
                </QuoteButton>
              </div>
            </Reveal>
          )}
        </Container>
      </Section>

      {view.shipmentImages.length > 0 && (
        <Section className="bg-cream">
          <Container>
            <Reveal>
              <SectionHeading eyebrow="From our shipments" title="Shipment gallery." />
            </Reveal>
            <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {view.shipmentImages.map((img, i) => (
                <Reveal as="li" key={img.url} delay={(i % 3) * 0.06} className="relative aspect-[4/3] overflow-hidden bg-mist">
                  <Image
                    src={img.url}
                    alt={img.alt || "SaltTerra Global shipment"}
                    fill
                    sizes="(min-width: 1024px) 33vw, 50vw"
                    className="object-cover"
                  />
                </Reveal>
              ))}
            </ul>
          </Container>
        </Section>
      )}

      <FinalCta />
    </>
  );
}
