import { CalendarDays, MessageSquareQuote } from "lucide-react";
import Image from "next/image";
import { AppointmentButton, QuoteButton } from "@/components/modals/triggers";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

export function FinalCta({
  title = "Looking for a Reliable Salt Supply Partner?",
  text = "Share your product, quantity, packaging, and destination requirements, and our team will get back to you with suitable options.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="bg-salt py-16 sm:py-20 lg:py-24">
      <Container>
        <Reveal>
          <div className="relative isolate overflow-hidden bg-navy-900 px-6 py-14 text-white sm:px-12 sm:py-16 lg:px-16 lg:py-20">
            <Image src="/images/salt-pans.jpg" alt="" fill sizes="(min-width: 1280px) 1240px, 100vw" className="-z-20 object-cover opacity-30 duotone" />
            <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy-950 via-navy-900/90 to-navy-800/60" aria-hidden />
            <div className="absolute top-0 left-0 h-1 w-24 bg-gold-500" aria-hidden />
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
              <div className="max-w-2xl">
                <h2 className="text-[1.85rem] leading-[1.12] font-bold text-white sm:text-4xl lg:text-[2.6rem]">{title}</h2>
                <p className="mt-5 text-base leading-relaxed text-white/75 sm:text-lg">{text}</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <QuoteButton variant="gold" size="lg" className="w-full sm:w-auto">
                  <MessageSquareQuote className="h-4 w-4" aria-hidden /> Request a Quote
                </QuoteButton>
                <AppointmentButton variant="outline-white" size="lg" className="w-full sm:w-auto">
                  <CalendarDays className="h-4 w-4" aria-hidden /> Discuss Your Requirements
                </AppointmentButton>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
