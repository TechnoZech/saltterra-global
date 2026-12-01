import { CalendarDays, Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { ContactQuoteForm } from "@/components/contact/ContactQuoteForm";
import { PageHero } from "@/components/layout/PageHero";
import { AppointmentButton } from "@/components/modals/triggers";
import { Container, Section } from "@/components/ui/Container";
import { formatAddress } from "@/data/company";
import { getCompanySettings } from "@/lib/queries";
import { telHref } from "@/lib/utils";
import { whatsappUrl } from "@/lib/whatsapp";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact SaltTerra Global in Gandhidham, Kutch, Gujarat, India for salt export enquiries, quotations and business meetings.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getCompanySettings();
  const address = formatAddress(settings.address);
  const mapQuery = encodeURIComponent(address);
  const mapLink = settings.address.mapUrl || `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  const channels = [
    settings.phone && {
      icon: Phone,
      label: "Phone",
      value: settings.phone,
      href: telHref(settings.phone),
    },
    settings.whatsapp && {
      icon: WhatsAppIcon,
      label: "WhatsApp",
      value: settings.whatsapp,
      href: whatsappUrl(settings.whatsapp, "Hello SaltTerra Global, I would like to discuss a salt requirement."),
      external: true,
    },
    settings.email && {
      icon: Mail,
      label: "Email",
      value: settings.email,
      href: `mailto:${settings.email}`,
    },
  ].filter(Boolean) as { icon: typeof Phone; label: string; value: string; href: string; external?: boolean }[];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Let's talk about your salt requirements."
        description="Send us an enquiry, call or message us on WhatsApp, or book a time to discuss your requirements with our team."
        breadcrumbs={[{ label: "Contact" }]}
      />

      <Section className="pt-12 sm:pt-16">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Contact details */}
          <aside className="space-y-6 lg:col-span-5">
            <div className="border border-navy-900/10 bg-white">
              <ul className="divide-y divide-navy-900/10">
                {channels.map((c) => (
                  <li key={c.label}>
                    <a
                      href={c.href}
                      {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex items-center gap-4 p-5 transition-colors hover:bg-cream sm:p-6"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy-50 text-navy-800 transition-colors group-hover:bg-navy-900 group-hover:text-white">
                        <c.icon className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold tracking-[0.14em] text-muted uppercase">{c.label}</span>
                        <span className="mt-0.5 block text-[16px] font-semibold break-all text-navy-900">{c.value}</span>
                      </span>
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href={mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-4 p-5 transition-colors hover:bg-cream sm:p-6"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy-50 text-navy-800 transition-colors group-hover:bg-navy-900 group-hover:text-white">
                      <MapPin className="h-5 w-5" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-xs font-semibold tracking-[0.14em] text-muted uppercase">Office</span>
                      <span className="mt-0.5 block text-[16px] leading-snug font-semibold text-navy-900">{address}</span>
                      <span className="mt-1.5 inline-block text-sm font-medium text-navy-700 underline-offset-2 group-hover:underline">
                        Open in Google Maps
                      </span>
                    </span>
                  </a>
                </li>
                {settings.businessHours && (
                  <li className="flex items-center gap-4 p-5 sm:p-6">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy-50 text-navy-800">
                      <Clock className="h-5 w-5" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-xs font-semibold tracking-[0.14em] text-muted uppercase">Business hours</span>
                      <span className="mt-0.5 block text-[16px] font-semibold text-navy-900">{settings.businessHours}</span>
                    </span>
                  </li>
                )}
              </ul>
            </div>

            <div className="relative overflow-hidden bg-navy-900 p-7 text-white">
              <div className="absolute top-0 left-0 h-1 w-16 bg-gold-500" aria-hidden />
              <CalendarDays className="h-7 w-7 text-gold-500" strokeWidth={1.5} aria-hidden />
              <h2 className="mt-5 text-xl font-bold text-white">Prefer to talk it through?</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-white/70">
                Request a phone, video or in-person meeting at a time that suits you. We will contact you to confirm.
              </p>
              <AppointmentButton variant="gold" className="mt-6">
                Book an Appointment
              </AppointmentButton>
            </div>

            <div className="relative aspect-[4/3] overflow-hidden border border-navy-900/10 bg-mist">
              <iframe
                title="SaltTerra Global office location on Google Maps"
                src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </aside>

          {/* Enquiry form */}
          <div className="lg:col-span-7">
            <div className="border border-navy-900/10 bg-white p-5 sm:p-8 lg:p-10">
              <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">Send an enquiry</h2>
              <p className="mt-2 mb-8 text-[15px] text-muted">
                Tell us what you need. Fields marked <span className="text-gold-600">*</span> are required.
              </p>
              <ContactQuoteForm />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
