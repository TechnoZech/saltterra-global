import { Boxes, Globe2, Handshake, Layers, Route, ShieldCheck, type LucideIcon } from "lucide-react";
import { Container, Section } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const REASONS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: ShieldCheck,
    title: "Quality Focus",
    text: "Products checked against agreed specifications, with attention to purity, consistency and clean handling.",
  },
  {
    icon: Globe2,
    title: "Global Reach",
    text: "Experience supplying international buyers, with shipments to markets across the Middle East, Asia and Africa.",
  },
  {
    icon: Layers,
    title: "Diverse Product Range",
    text: "Edible, industrial and tablet salt grades from a single, coordinated source in Kutch, Gujarat.",
  },
  {
    icon: Boxes,
    title: "Flexible Supply",
    text: "Grades, packaging and order volumes discussed and aligned to each buyer's requirements.",
  },
  {
    icon: Route,
    title: "Reliable Coordination",
    text: "Clear communication from enquiry to dispatch, covering documentation, packaging and container loading.",
  },
  {
    icon: Handshake,
    title: "Long-Term Partnerships",
    text: "We work for consistent, repeat supply relationships built on transparency and dependable service.",
  },
];

export function WhyChoose() {
  return (
    <Section className="relative overflow-hidden bg-navy-900 text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle,white_1px,transparent_1px)] [background-size:22px_22px]"
        aria-hidden
      />
      <Container className="relative">
        <Reveal>
          <SectionHeading
            tone="dark"
            eyebrow="Why SaltTerra Global"
            title="Why Choose SaltTerra Global?"
            description="A dependable partner for buyers who value consistent quality, clear communication and professional export handling."
          />
        </Reveal>
        <div className="mt-14 grid border-t border-l border-white/10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {REASONS.map((r, i) => (
            <Reveal key={r.title} delay={(i % 3) * 0.08} className="border-r border-b border-white/10">
              <div className="group h-full p-7 transition-colors duration-300 hover:bg-white/[0.04] sm:p-9">
                <div className="flex items-center justify-between">
                  <r.icon className="h-8 w-8 text-gold-500" strokeWidth={1.5} aria-hidden />
                  <span className="text-xs font-semibold tracking-[0.2em] text-white/30">0{i + 1}</span>
                </div>
                <h3 className="mt-7 text-xl font-bold text-white">{r.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-white/65">{r.text}</p>
                <span className="mt-6 block h-px w-10 bg-gold-500/60 transition-all duration-500 group-hover:w-20" aria-hidden />
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
