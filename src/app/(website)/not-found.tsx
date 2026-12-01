import { ArrowLeft } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-[80svh] items-center overflow-hidden bg-navy-900 pt-20 text-white">
      <div
        className="absolute inset-0 -z-10 opacity-[0.07]"
        style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "24px 24px" }}
        aria-hidden
      />
      <Container className="py-20">
        <p className="eyebrow eyebrow-light">Error 404</p>
        <h1 className="mt-4 max-w-2xl text-4xl leading-tight font-bold text-white sm:text-5xl">This page could not be found.</h1>
        <p className="mt-5 max-w-xl text-lg text-white/70">
          The page may have moved, or the link may be incorrect. Explore our products or return to the homepage.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/" variant="gold" size="lg">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </ButtonLink>
          <ButtonLink href="/products" variant="outline-white" size="lg">
            View products
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
