import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { CountUp } from "@/components/ui/CountUp";
import type { ExportStatistic } from "@/types";

export function Stats({ stats }: { stats: ExportStatistic[] }) {
  if (stats.length === 0) return null;
  return (
    <section className="relative isolate overflow-hidden bg-navy-950 py-16 text-white sm:py-20" aria-label="Export statistics">
      <Image
        src="/images/container-ship.jpg"
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover opacity-40 duotone"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy-950 via-navy-950/85 to-navy-900/70" aria-hidden />
      <Container>
        <dl
          className="grid gap-y-10 divide-white/15 sm:divide-x"
          style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 200px), 1fr))` }}
        >
          {stats.map((s) => (
            <div key={s.label} className="sm:px-8 sm:first:pl-0">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <CountUp value={s.value} className="block text-5xl font-extrabold tracking-[-0.03em] text-white tabular-nums lg:text-6xl" />
                <span aria-hidden className="mt-3 flex items-center gap-3 text-sm font-semibold tracking-[0.12em] text-gold-300 uppercase">
                  <span className="h-px w-6 bg-gold-500" />
                  {s.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
