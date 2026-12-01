import { ArrowUpRight, FileCheck2 } from "lucide-react";
import Link from "next/link";
import { CertificateCard } from "@/components/quality/CertificateCard";
import { QuoteButton } from "@/components/modals/triggers";
import { Container, Section } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { CertificateDTO } from "@/types";

export function CertificationsPreview({ certificates }: { certificates: CertificateDTO[] }) {
  const shown = certificates.slice(0, 3);
  return (
    <Section>
      <Container>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <Reveal>
            <SectionHeading
              eyebrow="Quality & Compliance"
              title="Quality and Compliance Matter."
              description="We work to buyer specifications and maintain the documentation international shipments require. Certificates and compliance documents are shared transparently with our buyers."
            />
            <Link
              href="/quality"
              className="group mt-8 inline-flex items-center gap-2 text-[15px] font-semibold text-navy-900"
            >
              Quality & certifications
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Reveal>

          {shown.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {shown.map((c, i) => (
                <Reveal key={c.id} delay={i * 0.08}>
                  <CertificateCard certificate={c} compact />
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal delay={0.1}>
              <div className="flex h-full flex-col justify-center border border-navy-900/10 bg-cream p-8 sm:p-10">
                <FileCheck2 className="h-9 w-9 text-gold-600" strokeWidth={1.5} aria-hidden />
                <h3 className="mt-6 text-xl font-bold text-navy-900">Documentation available on request</h3>
                <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-muted">
                  Product documentation and compliance details for your market can be shared during your enquiry. Verified
                  certificates will be published on our Quality &amp; Certifications page.
                </p>
                <div className="mt-7">
                  <QuoteButton variant="outline">Request documentation</QuoteButton>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </Container>
    </Section>
  );
}
