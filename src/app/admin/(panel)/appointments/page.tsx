import type { Metadata } from "next";
import { Suspense } from "react";
import { AppointmentsManager } from "@/components/admin/AppointmentsManager";
import { AdminPageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Appointments" };

export default function AppointmentsPage() {
  return (
    <>
      <AdminPageHeader
        title="Appointment requests"
        description="Meeting requests from buyers. A request is not a confirmed booking until you agree a time with the buyer."
      />
      <Suspense>
        <AppointmentsManager />
      </Suspense>
    </>
  );
}
