import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Container, Section } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ProductDTO } from "@/types";

export function Portfolio({ products }: { products: ProductDTO[] }) {
  return (
    <Section className="bg-cream">
      <Container>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <SectionHeading
              eyebrow="Products"
              title="Our Salt Portfolio"
              description="Comprehensive salt solutions for food, industrial, and water treatment applications."
            />
          </Reveal>
          <Reveal delay={0.1}>
            <Link href="/products" className="group inline-flex items-center gap-2 text-[15px] font-semibold text-navy-900">
              View all products
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3 lg:mt-16 lg:gap-8">
          {PRODUCT_CATEGORIES.map((cat, i) => {
            const count = products.filter((p) => p.category === cat.value).length;
            return (
              <Reveal key={cat.value} delay={i * 0.08}>
                <Link
                  href={`/products?category=${cat.value}`}
                  className="group flex h-full flex-col border border-navy-900/10 bg-white transition-shadow duration-300 hover:shadow-[0_24px_50px_-28px_rgba(16,44,70,0.45)]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-navy-900">
                    <Image
                      src={cat.image}
                      alt={`${cat.label} — representative image`}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className={cn(
                        "object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]",
                        cat.value !== "edible" && "duotone",
                      )}
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-navy-950/70 via-navy-950/10 to-transparent" aria-hidden />
                    {cat.value !== "edible" && <div className="absolute inset-0 bg-navy-800/35 mix-blend-multiply" aria-hidden />}
                    <span className="absolute top-5 left-5 text-xs font-bold tracking-[0.2em] text-white/90">0{i + 1}</span>
                    <h3 className="absolute right-5 bottom-5 left-5 text-2xl font-bold text-white">{cat.label}</h3>
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <p className="text-[15px] leading-relaxed text-muted">{cat.description}</p>
                    <p className="mt-6 text-xs font-semibold tracking-[0.18em] text-gold-600 uppercase">Main applications</p>
                    <ul className="mt-3 mb-8 flex flex-wrap gap-2">
                      {cat.applications.map((a) => (
                        <li key={a} className="rounded-[2px] border border-navy-900/10 bg-salt px-2.5 py-1 text-[13px] text-navy-900">
                          {a}
                        </li>
                      ))}
                    </ul>
                    <span className="mt-auto flex items-center justify-between border-t border-navy-900/8 pt-5 text-[15px] font-semibold text-navy-900">
                      Explore Products{count > 0 ? ` (${count})` : ""}
                      <ArrowUpRight className="h-4 w-4 text-gold-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
