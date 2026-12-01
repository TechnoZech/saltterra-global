import type { Metadata } from "next";
import { ChangePasswordForm, SettingsForm } from "@/components/admin/SettingsForm";
import { AdminPageHeader } from "@/components/admin/ui";
import { connectDB } from "@/lib/mongodb";
import { toSettingsDTO } from "@/lib/serializers";
import { CompanySettings } from "@/models/CompanySettings";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  await connectDB();
  const settings = toSettingsDTO(await CompanySettings.findOne({ singleton: "company" }).lean());

  return (
    <div className="space-y-6 pb-24">
      <AdminPageHeader title="Company settings" description="Contact details, branding and statistics shown across the public website. Changes go live as soon as you save." />
      <SettingsForm initial={settings} />
      <ChangePasswordForm />
    </div>
  );
}
