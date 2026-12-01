"use client";

import { useState } from "react";
import { AppointmentForm } from "@/components/forms/AppointmentForm";
import { Modal } from "@/components/ui/Modal";

export function AppointmentModal({ open, onClose, whatsapp }: { open: boolean; onClose: () => void; whatsapp: string }) {
  const [submitting, setSubmitting] = useState(false);
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={!submitting}
      title="Let's Schedule a Business Discussion."
      description="Choose your preferred meeting details and our team will get in touch to coordinate."
    >
      <AppointmentForm whatsapp={whatsapp} onClose={onClose} onSubmittingChange={setSubmitting} />
    </Modal>
  );
}
