"use client";

import { QuoteForm } from "@/components/forms/QuoteForm";
import { useEnquiry } from "@/components/modals/EnquiryProvider";

export function ContactQuoteForm() {
  const { products, whatsapp } = useEnquiry();
  return <QuoteForm products={products} whatsapp={whatsapp} source="contact-page" idPrefix="contact" stickySubmit={false} />;
}
