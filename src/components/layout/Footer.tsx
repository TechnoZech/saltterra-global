import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { FacebookIcon, InstagramIcon, LinkedInIcon, WhatsAppIcon, XIcon, YouTubeIcon } from "@/components/brand/SocialIcons";
import { Container } from "@/components/ui/Container";
import { formatAddress } from "@/data/company";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { telHref } from "@/lib/utils";
import { whatsappUrl } from "@/lib/whatsapp";
import type { CompanySettingsDTO } from "@/types";

const COMPANY_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/products", label: "Products" },
  { href: "/global-reach", label: "Global Reach" },
  { href: "/quality", label: "Quality & Certifications" },
  { href: "/contact", label: "Contact" },
];

export function Footer({ settings }: { settings: CompanySettingsDTO }) {
  const socials = [
    { href: settings.socialLinks.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
    { href: settings.socialLinks.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: settings.socialLinks.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: settings.socialLinks.x, label: "X", Icon: XIcon },
    { href: settings.socialLinks.youtube, label: "YouTube", Icon: YouTubeIcon },
  ].filter((s) => s.href);

  return (
    <footer className="relative overflow-hidden bg-navy-950 text-white/70">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "22px 22px" }}
        aria-hidden
      />
      <Container className="relative">
        <div className="grid gap-12 py-16 sm:py-20 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:gap-10">
          <div>
            <Logo variant="white" />
            <p className="mt-6 max-w-xs text-[15px] leading-relaxed text-white/60">{settings.tagline}</p>
            {socials.length > 0 && (
              <ul className="mt-7 flex gap-2">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-gold-300 hover:text-gold-300"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-[0.2em] text-gold-300 uppercase">Company</h2>
            <ul className="mt-5 space-y-3 text-[15px]">
              {COMPANY_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-[0.2em] text-gold-300 uppercase">Products</h2>
            <ul className="mt-5 space-y-3 text-[15px]">
              {PRODUCT_CATEGORIES.map((c) => (
                <li key={c.value}>
                  <Link href={`/products?category=${c.value}`} className="transition-colors hover:text-white">
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-[0.2em] text-gold-300 uppercase">Contact</h2>
            <ul className="mt-5 space-y-4 text-[15px]">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden />
                <a href={settings.address.mapUrl || "#"} target="_blank" rel="noopener noreferrer" className="leading-relaxed hover:text-white">
                  {formatAddress(settings.address)}
                </a>
              </li>
              {settings.phone && (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden />
                  <a href={telHref(settings.phone)} className="hover:text-white">
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings.whatsapp && (
                <li className="flex gap-3">
                  <WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                  <a href={whatsappUrl(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    WhatsApp {settings.whatsapp}
                  </a>
                </li>
              )}
              {settings.email && (
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden />
                  <a href={`mailto:${settings.email}`} className="break-all hover:text-white">
                    {settings.email}
                  </a>
                </li>
              )}
              {settings.businessHours && (
                <li className="flex gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden />
                  <span>{settings.businessHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 py-7 text-[13px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.companyName}. All rights reserved.
          </p>
          <ul className="flex gap-6">
            <li>
              <Link href="/privacy-policy" className="hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>
      </Container>
    </footer>
  );
}
