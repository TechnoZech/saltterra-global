import { ClipboardCheck, Container as ContainerIcon, Factory, Mountain, Package, Ship, type LucideIcon } from "lucide-react";
import { Container, Section } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const EXPORT_STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Mountain, title: "Salt Sourcing", text: "Salt sourced from producers in the Kutch region of Gujarat." },
  { icon: Factory, title: "Processing", text: "Refining, grading and sizing coordinated to the required grade." },
  { icon: ClipboardCheck, title: "Quality Inspection", text: "Product checked against the agreed specification before packing." },
  { icon: Package, title: "Packaging", text: "Packed and labelled to buyer and destination requirements." },
  { icon: ContainerIcon, title: "Port & Container Loading", text: "Container stuffing and export documentation at the port of loading." },
  { icon: Ship, title: "Global Delivery", text: "Shipment coordinated through to the destination port." },
];

export function ExportProcess() {
  return (
    <Section className="bg-cream">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="How we work"
            title="Our Export Process"
            description="A clear, coordinated process from the salt pans of Kutch to your destination port."
          />
        </Reveal>
        <ol className="relative mt-14 grid gap-0 lg:mt-20 lg:grid-cols-6 lg:gap-6">
          <span className="absolute top-7 right-[8%] left-[8%] hidden h-px bg-navy-900/15 lg:block" aria-hidden />
          {EXPORT_STEPS.map((step, i) => (
            <Reveal
              as="li"
              key={step.title}
              delay={i * 0.07}
              className="relative flex gap-5 pb-10 last:pb-0 lg:flex-col lg:items-center lg:gap-0 lg:pb-0 lg:text-center"
            >
                {i < EXPORT_STEPS.length - 1 && (
                  <span className="absolute top-14 bottom-0 left-7 w-px bg-navy-900/15 lg:hidden" aria-hidden />
                )}
                <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-navy-900/15 bg-white text-navy-800 shadow-[0_0_0_6px_var(--color-cream)] transition-colors duration-300 group-hover:bg-navy-900">
                  <step.icon className="h-6 w-6" strokeWidth={1.6} aria-hidden />
                </span>
                <div className="pt-1.5 lg:pt-6">
                  <span className="text-xs font-bold tracking-[0.2em] text-gold-600">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-1.5 text-lg font-bold text-navy-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
                </div>
            </Reveal>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
