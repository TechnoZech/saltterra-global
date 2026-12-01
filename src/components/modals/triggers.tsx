"use client";

import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { useEnquiry, type QuotePrefill } from "@/components/modals/EnquiryProvider";

type ButtonProps = Omit<ComponentProps<typeof Button>, "onClick" | "children"> & { children: ReactNode };

export function QuoteButton({ prefill, children, ...props }: ButtonProps & { prefill?: QuotePrefill }) {
  const { openQuote } = useEnquiry();
  return (
    <Button onClick={() => openQuote(prefill)} {...props}>
      {children}
    </Button>
  );
}

export function AppointmentButton({ children, ...props }: ButtonProps) {
  const { openAppointment } = useEnquiry();
  return (
    <Button onClick={openAppointment} {...props}>
      {children}
    </Button>
  );
}
