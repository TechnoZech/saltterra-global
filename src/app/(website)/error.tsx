"use client";

import { RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function WebsiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="flex min-h-[80svh] items-center bg-navy-900 pt-20 text-white">
      <Container className="py-20">
        <p className="eyebrow eyebrow-light">Something went wrong</p>
        <h1 className="mt-4 max-w-2xl text-4xl leading-tight font-bold text-white sm:text-5xl">We couldn&apos;t load this page.</h1>
        <p className="mt-5 max-w-xl text-lg text-white/70">Please try again. If the problem continues, contact us directly.</p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Button variant="gold" size="lg" onClick={reset}>
            <RotateCcw className="h-4 w-4" /> Try again
          </Button>
          <ButtonLink href="/contact" variant="outline-white" size="lg">
            Contact us
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
