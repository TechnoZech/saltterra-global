import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { EnquiryProvider } from "@/components/modals/EnquiryProvider";
import { formatAddress } from "@/data/company";
import { getCompanySettings, getProductSummaries } from "@/lib/queries";
import { digitsOnly } from "@/lib/utils";

export const revalidate = 300;

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, products] = await Promise.all([getCompanySettings(), getProductSummaries()]);
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.companyName,
    url: siteUrl,
    logo: settings.logo
      ? new URL(settings.logo.url, `${siteUrl}/`).toString()
      : `${siteUrl}/brand/logo-primary.svg`,
    slogan: settings.tagline,
    email: settings.email,
    telephone: settings.phone ? `+${digitsOnly(settings.phone)}` : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: [settings.address.line1, settings.address.line2].filter(Boolean).join(", "),
      addressLocality: settings.address.city,
      addressRegion: [settings.address.region, settings.address.state].filter(Boolean).join(", "),
      addressCountry: "IN",
    },
    description: `Salt trading and export company based in ${formatAddress({ ...settings.address, line1: "", line2: "" })}.`,
    sameAs: Object.values(settings.socialLinks).filter(Boolean),
  };

  return (
    <EnquiryProvider products={products} whatsapp={settings.whatsapp}>
      <a
        href="#main"
        className="sr-only z-[60] rounded bg-navy-900 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Navbar products={products} logo={settings.logo} phone={settings.phone} email={settings.email} whatsapp={settings.whatsapp} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} />
      <FloatingWhatsApp number={settings.whatsapp} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c") }}
      />
    </EnquiryProvider>
  );
}
