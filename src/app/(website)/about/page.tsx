import { ClipboardCheck, Compass, FileCheck2, Globe2, Handshake, HeartHandshake, Leaf, PackageCheck, Target } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { FinalCta } from "@/components/home/FinalCta";
import { PageHero } from "@/components/layout/PageHero";
import { Container, Section } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "SaltTerra Global is a professional salt trading and export company based in Kutch, Gujarat, India, connecting quality salt products to global markets.",
  alternates: { canonical: "/about" },
};

const PILLARS = [
  {
    icon: Compass,
    label: "Our Vision",
    text: "To be the preferred global partner for quality salt solutions.",
  },
  {
    icon: Target,
    label: "Our Mission",
    text: "To deliver quality, reliability, and value through responsible sourcing and global partnerships.",
  },
  {
    icon: HeartHandshake,
    label: "Our Commitment",
    text: "Committed to purity, integrity, and sustainability in everything we do.",
  },
];

const QUALITY_APPROACH = [
  {
    icon: ClipboardCheck,
    title: "Specification-led supply",
    text: "Every order starts with a clear understanding of the grade, specification and end use the buyer requires.",
  },
  {
    icon: PackageCheck,
    title: "Checks before dispatch",
    text: "Product and packaging are checked against the agreed requirements before container loading.",
  },
  {
    icon: FileCheck2,
    title: "Transparent documentation",
    text: "Documentation for each shipment is prepared carefully and shared openly with our buyers.",
  },
  {
    icon: Leaf,
    title: "Responsible sourcing",
    text: "We source responsibly from the Kutch region and value long-term, fair relationships across our supply chain.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Connecting quality salt from India to the world."
        description="A salt trading and export company based in Kutch, Gujarat — India's leading salt-producing region."
        image="/images/hero-kutch.jpg"
        breadcrumbs={[{ label: "About Us" }]}
      />

      {/* Our Company */}
      <Section>
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">Our Company</p>
            <h2 className="mt-4 text-[1.85rem] leading-[1.12] font-bold sm:text-4xl">
              Professional salt trading and export from Kutch, Gujarat.
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7">
            <p className="text-xl leading-relaxed font-medium text-navy-900 sm:text-[1.4rem] sm:leading-[1.55]">
              SaltTerra Global is a professional salt trading and export company based in Kutch, Gujarat, India. We connect
              quality salt products to global markets through reliable sourcing, responsible business practices, and
              professional export coordination.
            </p>
            <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">
              We work with international buyers who need edible, industrial and tablet salt delivered to their specification.
              Our role is to bring the right product, packaging and documentation together, and to keep communication clear
              from the first enquiry to the final shipment.
            </p>
          </Reveal>
        </Container>
      </Section>

      {/* Vision / Mission / Commitment */}
      <section className="relative isolate overflow-hidden bg-navy-900 text-white">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[300px] lg:min-h-full">
            <Image
              src="/images/salt-crystals.jpg"
              alt="Close-up of salt crystals"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-navy-950/25" aria-hidden />
          </div>
          <div className="px-5 py-16 sm:px-10 sm:py-20 lg:px-16 lg:py-24 xl:px-20">
            <ul className="max-w-xl space-y-12">
              {PILLARS.map((p, i) => (
                <Reveal as="li" key={p.label} delay={i * 0.1} className="flex gap-6">
                  <p.icon className="mt-1 h-8 w-8 shrink-0 text-gold-500" strokeWidth={1.5} aria-hidden />
                  <div>
                    <h2 className="text-xs font-bold tracking-[0.2em] text-gold-300 uppercase">{p.label}</h2>
                    <p className="mt-3 text-xl leading-snug font-semibold text-white sm:text-2xl">&ldquo;{p.text}&rdquo;</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Approach to Quality */}
      <Section className="bg-cream">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Our Approach to Quality"
              title="Quality is built into how we work."
              description="We focus on what matters to buyers: the right grade, consistent product, careful packaging and complete documentation."
            />
          </Reveal>
          <div className="mt-14 grid gap-px bg-navy-900/10 sm:grid-cols-2 lg:grid-cols-4">
            {QUALITY_APPROACH.map((q, i) => (
              <Reveal key={q.title} delay={i * 0.08} className="bg-cream">
                <div className="h-full bg-white p-7 sm:p-8">
                  <q.icon className="h-7 w-7 text-navy-700" strokeWidth={1.5} aria-hidden />
                  <h3 className="mt-6 text-lg font-bold text-navy-900">{q.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{q.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Global Partnerships */}
      <Section>
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <SectionHeading
              eyebrow="Global Partnerships"
              title="Long-term relationships, not one-off shipments."
              description="We value buyers who are looking for a dependable, repeat supply partner. Clear communication, honest commitments and consistent service are at the centre of every relationship we build."
            />
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Globe2, text: "Supplying buyers in the Middle East, Asia and Africa" },
                { icon: Handshake, text: "Partnerships built on transparency and trust" },
              ].map((item) => (
                <li key={item.text} className="flex gap-3 border-t border-navy-900/10 pt-4 text-[15px] font-medium text-navy-900">
                  <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" aria-hidden />
                  {item.text}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="relative">
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src="/images/containers-port.jpg"
                alt="Shipping containers stacked at a port terminal"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-4 -left-4 -z-10 hidden h-32 w-32 bg-gold-100 sm:block" aria-hidden />
          </Reveal>
        </Container>
      </Section>

      <FinalCta />
    </>
  );
}
