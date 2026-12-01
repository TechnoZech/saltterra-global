import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  description,
  image,
  breadcrumbs = [],
  children,
  duotone = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  image?: string;
  breadcrumbs?: { href?: string; label: string }[];
  children?: ReactNode;
  duotone?: boolean;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-900 pt-[72px] text-white lg:pt-20">
      {image && (
        <>
          <Image src={image} alt="" fill priority sizes="100vw" className={cn("-z-20 object-cover", duotone && "duotone")} />
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy-950/95 via-navy-900/85 to-navy-900/55" aria-hidden />
        </>
      )}
      {!image && (
        <div
          className="absolute inset-0 -z-10 opacity-[0.07]"
          style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "24px 24px" }}
          aria-hidden
        />
      )}
      <Container className="py-16 sm:py-20 lg:py-24">
        {breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-8 animate-fade-in">
            <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-white/60">
              <li>
                <Link href="/" className="hover:text-white">
                  Home
                </Link>
              </li>
              {breadcrumbs.map((b, i) => (
                <li key={`${i}-${b.label}`} className="flex items-center gap-1.5">
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                  {b.href ? (
                    <Link href={b.href} className="hover:text-white">
                      {b.label}
                    </Link>
                  ) : (
                    <span className="text-white/90" aria-current="page">
                      {b.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="max-w-3xl">
          {eyebrow && <p className="eyebrow eyebrow-light animate-fade-up">{eyebrow}</p>}
          <h1 className="mt-4 animate-fade-up text-[2.1rem] leading-[1.08] font-bold text-white [animation-delay:80ms] sm:text-5xl lg:text-[3.4rem]">
            {title}
          </h1>
          {description && (
            <p className="mt-5 max-w-2xl animate-fade-up text-base leading-relaxed text-white/75 [animation-delay:160ms] sm:text-lg">
              {description}
            </p>
          )}
          {children && <div className="mt-8 animate-fade-up [animation-delay:240ms]">{children}</div>}
        </div>
      </Container>
    </section>
  );
}
