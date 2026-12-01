"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { AppointmentModal } from "@/components/modals/AppointmentModal";
import { QuoteModal } from "@/components/modals/QuoteModal";
import type { ENQUIRY_SOURCES } from "@/lib/constants";
import type { ProductSummary } from "@/types";

export type QuotePrefill = {
  category?: string;
  product?: string;
  source?: (typeof ENQUIRY_SOURCES)[number];
};

type EnquiryContextValue = {
  openQuote: (prefill?: QuotePrefill) => void;
  openAppointment: () => void;
  products: ProductSummary[];
  whatsapp: string;
};

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

export function useEnquiry() {
  const ctx = useContext(EnquiryContext);
  if (!ctx) throw new Error("useEnquiry must be used inside <EnquiryProvider>");
  return ctx;
}

export function EnquiryProvider({
  children,
  products,
  whatsapp,
}: {
  children: ReactNode;
  products: ProductSummary[];
  whatsapp: string;
}) {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [prefill, setPrefill] = useState<QuotePrefill>({});
  const [appointmentOpen, setAppointmentOpen] = useState(false);

  const openQuote = useCallback((p?: QuotePrefill) => {
    setPrefill({ ...p });
    setAppointmentOpen(false);
    setQuoteOpen(true);
  }, []);

  const openAppointment = useCallback(() => {
    setQuoteOpen(false);
    setAppointmentOpen(true);
  }, []);

  const value = useMemo(
    () => ({ openQuote, openAppointment, products, whatsapp }),
    [openQuote, openAppointment, products, whatsapp],
  );

  return (
    <EnquiryContext.Provider value={value}>
      {children}
      <QuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} prefill={prefill} products={products} whatsapp={whatsapp} />
      <AppointmentModal open={appointmentOpen} onClose={() => setAppointmentOpen(false)} whatsapp={whatsapp} />
    </EnquiryContext.Provider>
  );
}
