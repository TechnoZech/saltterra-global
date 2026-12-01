import { ArrowRight, Check } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

const POINTS = ["Responsible sourcing from Kutch, Gujarat", "Reliable, consistent supply", "Professional export coordination"];

export function Intro() {
  return (
    <Section className="overflow-hidden">
      <Container className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative order-2 lg:order-1">
          <div className="relative aspect-[4/5] w-full max-w-xl overflow-hidden sm:aspect-[5/4] lg:aspect-[4/5]">
            <Image
              src="/images/salt-crystals.jpg"
              alt="Close-up of white salt crystals"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -right-2 bottom-8 w-60 bg-navy-900 p-6 text-white shadow-xl sm:right-0 lg:-right-10">
            <p className="text-xs font-semibold tracking-[0.2em] text-gold-300 uppercase">Based in</p>
            <p className="mt-2 text-lg leading-snug font-bold">Gandhidham, Kutch</p>
            <p className="mt-1 text-sm text-white/65">Gujarat, India</p>
          </div>
          <div className="absolute -top-4 -left-4 -z-10 hidden h-40 w-40 border border-gold-500/50 sm:block" aria-hidden />
        </Reveal>

        <div className="order-1 lg:order-2">
          <Reveal>
            <p className="eyebrow">About SaltTerra Global</p>
            <h2 className="mt-4 text-[1.85rem] leading-[1.12] font-bold sm:text-4xl lg:text-[2.75rem]">
              Bridging India&apos;s Salt Heritage with Global Markets.
            </h2>
            <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">
              SaltTerra Global is a professional salt trading and export company based in Kutch, Gujarat, India. We connect
              quality salt products with international buyers through responsible sourcing, reliable supply, and professional
              export coordination.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <ul className="mt-8 space-y-3.5">
              {POINTS.map((p) => (
                <li key={p} className="flex items-center gap-3 text-[15px] font-medium text-navy-900">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-100 text-gold-700">
                    <Check className="h-3.5 w-3.5" aria-hidden />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <ButtonLink href="/about" variant="outline" className="mt-10">
              About Us <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
