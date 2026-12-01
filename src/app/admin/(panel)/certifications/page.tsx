import type { Metadata } from "next";
import { CertificatesManager } from "@/components/admin/CertificatesManager";
import { AdminPageHeader } from "@/components/admin/ui";
import { connectDB } from "@/lib/mongodb";
import { toCertificateDTO } from "@/lib/serializers";
import { Certificate } from "@/models/Certificate";

export const metadata: Metadata = { title: "Certifications" };

export default async function CertificationsPage() {
  await connectDB();
  const certificates = (await Certificate.find().sort({ displayOrder: 1, createdAt: 1 }).lean()).map(toCertificateDTO);

  return (
    <>
      <AdminPageHeader
        title="Certifications"
        description="Upload and manage certificates. The public Quality & Certifications page only lists published certificates with an uploaded document."
      />
      <CertificatesManager initial={certificates} />
    </>
  );
}
