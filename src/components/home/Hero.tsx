import { ArrowRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { QuoteButton } from "@/components/modals/triggers";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PRODUCT_CATEGORIES } from "@/lib/constants";

export function Hero({ headline }: { headline: string }) {
  const words = headline.split(/(?<=\.)\s+/);
  return (
    <section className="relative isolate flex min-h-[640px] items-end overflow-hidden bg-navy-950 text-white sm:min-h-[720px] lg:min-h-[100svh] lg:max-h-[980px]">
      <div className="absolute inset-0 -z-20 animate-slow-zoom">
        <Image
          src="/images/hero-kutch.jpg"
          alt="Salt flats in the Kutch region of Gujarat, India"
          fill
          priority
          quality={85}
          sizes="100vw"
          className="object-cover object-[60%_center]"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-navy-950 via-navy-950/70 to-navy-950/30" aria-hidden />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy-950/85 via-navy-950/40 to-transparent" aria-hidden />

      <Container className="pt-32 pb-10 sm:pb-14 lg:pb-16">
        <p className="eyebrow eyebrow-light animate-fade-up">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" aria-hidden /> Gandhidham · Kutch · Gujarat · India
          </span>
        </p>
        <h1 className="mt-6 max-w-4xl text-[2.5rem] leading-[1.04] font-extrabold tracking-[-0.03em] text-white sm:text-6xl lg:text-[4.6rem]">
          {words.map((w, i) => (
            <span
              key={w}
              className="block animate-fade-up"
              style={{ animationDelay: `${120 + i * 130}ms` }}
            >
              {i === words.length - 1 ? <span className="text-gold-300">{w}</span> : w}
            </span>
          ))}
        </h1>
        <p className="mt-7 max-w-xl animate-fade-up text-base leading-relaxed text-white/80 [animation-delay:560ms] sm:text-lg">
          Your trusted partner for premium edible, industrial, and tablet salt solutions from Kutch, Gujarat, India.
        </p>
        <div className="mt-9 flex animate-fade-up flex-col gap-3 [animation-delay:680ms] sm:flex-row">
          <ButtonLink href="/products" variant="gold" size="lg" className="w-full sm:w-auto">
            Explore Our Products <ArrowRight className="h-4 w-4" />
          </ButtonLink>
          <QuoteButton variant="outline-white" size="lg" className="w-full sm:w-auto">
            Request a Quote
          </QuoteButton>
        </div>

        <div className="mt-14 hidden animate-fade-in border-t border-white/15 pt-6 [animation-delay:900ms] md:block lg:mt-20">
          <ul className="grid grid-cols-3 divide-x divide-white/15">
            {PRODUCT_CATEGORIES.map((c, i) => (
              <li key={c.value} className="px-6 first:pl-0">
                <Link href={`/products?category=${c.value}`} className="group block">
                  <span className="text-xs font-semibold tracking-[0.2em] text-gold-300">0{i + 1}</span>
                  <span className="mt-1.5 flex items-center gap-2 text-lg font-bold text-white">
                    {c.label}
                    <ArrowRight className="h-4 w-4 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                  </span>
                  <span className="mt-1 block text-sm text-white/60">{c.applications.slice(0, 2).join(" · ")}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
