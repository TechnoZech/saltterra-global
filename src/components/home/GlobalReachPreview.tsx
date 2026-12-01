import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { WorldMap } from "@/components/global/WorldMap";
import { MarketLists } from "@/components/global/MarketLists";
import { Container, Section } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { DestinationMarket } from "@/types";

export function GlobalReachPreview({ current, target }: { current: DestinationMarket[]; target: DestinationMarket[] }) {
  return (
    <Section className="overflow-hidden">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16">
          <div>
            <Reveal>
              <SectionHeading
                eyebrow="Global Reach"
                title="From Kutch to Global Markets."
                description="We supply international buyers from India's leading salt-producing region, coordinating each shipment from sourcing to the port of loading."
              />
            </Reveal>
            <Reveal delay={0.1}>
              <MarketLists current={current} target={target} className="mt-10" />
              <Link
                href="/global-reach"
                className="group mt-10 inline-flex items-center gap-2 text-[15px] font-semibold text-navy-900"
              >
                Explore our global reach
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </Reveal>
          </div>
          <Reveal delay={0.05} className="-mx-5 sm:mx-0">
            <WorldMap markets={[...current, ...target]} />
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
