"use client";

import { useState } from "react";
import { QuoteForm } from "@/components/forms/QuoteForm";
import { Modal } from "@/components/ui/Modal";
import type { QuotePrefill } from "@/components/modals/EnquiryProvider";
import type { ProductSummary } from "@/types";

export function QuoteModal({
  open,
  onClose,
  prefill,
  products,
  whatsapp,
}: {
  open: boolean;
  onClose: () => void;
  prefill: QuotePrefill;
  products: ProductSummary[];
  whatsapp: string;
}) {
  const [submitting, setSubmitting] = useState(false);
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={!submitting}
      title="Request a Quote"
      description="Share your requirements and our export team will get in touch with you."
    >
      <QuoteForm
        products={products}
        whatsapp={whatsapp}
        prefill={prefill}
        source={prefill.source ?? "quote-modal"}
        onClose={onClose}
        onSubmittingChange={setSubmitting}
      />
    </Modal>
  );
}
