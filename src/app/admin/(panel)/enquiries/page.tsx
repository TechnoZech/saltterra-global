import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiriesManager } from "@/components/admin/EnquiriesManager";
import { AdminPageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Enquiries" };

export default function EnquiriesPage() {
  return (
    <>
      <AdminPageHeader title="Enquiries" description="Quote requests submitted through the website. Open an enquiry to update its status, add notes or reply on WhatsApp." />
      <Suspense>
        <EnquiriesManager />
      </Suspense>
    </>
  );
}
