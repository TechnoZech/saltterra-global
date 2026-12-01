import type { Metadata } from "next";
import { CertificationsPreview } from "@/components/home/CertificationsPreview";
import { ExportProcess } from "@/components/home/ExportProcess";
import { FinalCta } from "@/components/home/FinalCta";
import { GlobalReachPreview } from "@/components/home/GlobalReachPreview";
import { Hero } from "@/components/home/Hero";
import { Intro } from "@/components/home/Intro";
import { Portfolio } from "@/components/home/Portfolio";
import { Stats } from "@/components/home/Stats";
import { WhyChoose } from "@/components/home/WhyChoose";
import { getActiveProducts, getCompanySettings, getExportCapability, getPublishedCertificates, publicExportView } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: "SaltTerra Global | Salt Exporter from Kutch, Gujarat, India" },
  description:
    "SaltTerra Global is a salt trading and export company in Gandhidham, Kutch, Gujarat, supplying edible, industrial and tablet salt to international buyers.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [settings, products, certificates, exportCapability] = await Promise.all([
    getCompanySettings(),
    getActiveProducts(),
    getPublishedCertificates(),
    getExportCapability(),
  ]);
  const exportView = publicExportView(exportCapability);

  return (
    <>
      <Hero headline={settings.secondaryTagline || "Pure Quality. Global Standards. Reliable Supply."} />
      <Intro />
      <Portfolio products={products} />
      <WhyChoose />
      <GlobalReachPreview current={exportView.currentMarkets} target={exportView.targetMarkets} />
      <Stats stats={settings.exportStatistics} />
      <ExportProcess />
      <CertificationsPreview certificates={certificates} />
      <FinalCta />
    </>
  );
}
