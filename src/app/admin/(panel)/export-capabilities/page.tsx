import type { Metadata } from "next";
import { ExportCapabilitiesForm } from "@/components/admin/ExportCapabilitiesForm";
import { AdminPageHeader } from "@/components/admin/ui";
import { connectDB } from "@/lib/mongodb";
import { toExportDTO } from "@/lib/serializers";
import { ExportCapability } from "@/models/ExportCapability";

export const metadata: Metadata = { title: "Export capabilities" };

export default async function ExportCapabilitiesPage() {
  await connectDB();
  const data = toExportDTO(await ExportCapability.findOne({ singleton: "export" }).lean());

  return (
    <>
      <AdminPageHeader
        title="Export capabilities"
        description="Information shown on the Global Reach page. Each section appears only when it is published and has content, so you can fill these in as details are confirmed."
      />
      <ExportCapabilitiesForm initial={data} />
    </>
  );
}
