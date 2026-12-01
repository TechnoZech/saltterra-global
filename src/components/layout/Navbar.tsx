"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarDays, ChevronDown, Mail, Menu, Phone, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { useEnquiry } from "@/components/modals/EnquiryProvider";
import { Button } from "@/components/ui/Button";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { cn, telHref } from "@/lib/utils";
import { whatsappUrl } from "@/lib/whatsapp";
import type { FileRef, ProductSummary } from "@/types";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/products", label: "Products", dropdown: true },
  { href: "/global-reach", label: "Global Reach" },
  { href: "/quality", label: "Quality & Certifications" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar({
  products,
  logo,
  phone,
  email,
  whatsapp,
}: {
  products: ProductSummary[];
  logo: FileRef | null;
  phone: string;
  email: string;
  whatsapp: string;
}) {
  const pathname = usePathname();
  const { openQuote, openAppointment } = useEnquiry();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileOpen(false);
    setMenuOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const solid = scrolled || mobileOpen;

  const openMenu = () => {
    window.clearTimeout(closeTimer.current);
    setMenuOpen(true);
  };
  const scheduleClose = () => {
    closeTimer.current = window.setTimeout(() => setMenuOpen(false), 140);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color] duration-300",
        solid ? "border-b border-navy-900/8 bg-white/95 shadow-[0_6px_24px_-12px_rgba(16,44,70,0.18)] backdrop-blur-md" : "border-b border-white/10 bg-transparent",
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 lg:h-20 lg:px-10">
        <Link href="/" className="relative z-10 shrink-0" aria-label="SaltTerra Global — Home">
          {logo && solid ? (
            <Image src={logo.url} alt="SaltTerra Global" width={180} height={48} className="h-10 w-auto object-contain" priority />
          ) : (
            <Logo variant={solid ? "default" : "white"} compact />
          )}
        </Link>

        <nav aria-label="Main navigation" className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-2">
            {LINKS.map((link) => {
              const active = isActive(pathname, link.href);
              const linkClass = cn(
                "relative inline-flex h-10 items-center gap-1 px-2.5 text-[14px] font-semibold transition-colors xl:px-3",
                solid ? "text-navy-900 hover:text-navy-600" : "text-white/90 hover:text-white",
                "after:absolute after:inset-x-3 after:bottom-1 after:h-px after:origin-left after:bg-gold-500 after:transition-transform after:duration-300",
                active ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100",
              );
              if (!link.dropdown) {
                return (
                  <li key={link.href}>
                    <Link href={link.href} className={linkClass} aria-current={active ? "page" : undefined}>
                      {link.label}
                    </Link>
                  </li>
                );
              }
              return (
                <li key={link.href} className="relative" onMouseEnter={openMenu} onMouseLeave={scheduleClose}>
                  <div className="flex items-center">
                    <Link href={link.href} className={linkClass} aria-current={active ? "page" : undefined}>
                      {link.label}
                    </Link>
                    <button
                      type="button"
                      className={cn("-ml-2 inline-flex h-10 w-7 items-center justify-center", solid ? "text-navy-900" : "text-white/90")}
                      aria-expanded={menuOpen}
                      aria-controls="products-menu"
                      aria-label="Show product categories"
                      onClick={() => setMenuOpen((o) => !o)}
                    >
                      <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", menuOpen && "rotate-180")} />
                    </button>
                  </div>
                  <AnimatePresence>
                    {menuOpen && (
                      <motion.div
                        id="products-menu"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.18 }}
                        className="absolute top-full left-1/2 w-[min(860px,calc(100vw-4rem))] -translate-x-1/2 pt-3"
                        onKeyDown={(e) => e.key === "Escape" && setMenuOpen(false)}
                      >
                        <div className="grid grid-cols-[1fr_1fr_1fr] overflow-hidden rounded-[4px] border border-navy-900/10 bg-white shadow-[0_24px_60px_-20px_rgba(16,44,70,0.35)]">
                          {PRODUCT_CATEGORIES.map((cat) => {
                            const items = products.filter((p) => p.category === cat.value);
                            return (
                              <div key={cat.value} className="border-r border-navy-900/8 p-6 last:border-r-0">
                                <Link
                                  href={`/products?category=${cat.value}`}
                                  className="group flex items-center justify-between text-[13px] font-bold tracking-[0.14em] text-gold-600 uppercase"
                                >
                                  {cat.label}
                                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                                </Link>
                                <ul className="mt-4 space-y-1">
                                  {items.map((p) => (
                                    <li key={p.id}>
                                      <Link
                                        href={`/products/${p.slug}`}
                                        className="block rounded-[3px] px-2 py-1.5 -mx-2 text-[14px] font-medium text-navy-900 hover:bg-navy-50"
                                      >
                                        {p.name}
                                      </Link>
                                    </li>
                                  ))}
                                  {items.length === 0 && <li className="text-sm text-muted">Products coming soon</li>}
                                </ul>
                              </div>
                            );
                          })}
                          <div className="col-span-3 flex items-center justify-between border-t border-navy-900/8 bg-cream/60 px-6 py-3.5">
                            <p className="text-[13px] text-muted">Specifications available on request for every grade.</p>
                            <Link href="/products" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy-900 hover:text-navy-600">
                              View full catalogue <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={openAppointment}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-[3px] px-3 text-[14px] font-semibold transition-colors",
              solid ? "text-navy-900 hover:bg-navy-50" : "text-white hover:bg-white/10",
            )}
            aria-label="Book an appointment"
          >
            <CalendarDays className="h-4 w-4" />
            <span className="hidden xl:inline">Book a Meeting</span>
          </button>
          <Button variant="gold" size="md" onClick={() => openQuote()}>
            Request a Quote
          </Button>
        </div>

        <button
          type="button"
          className={cn(
            "relative z-10 -mr-2 inline-flex h-12 w-12 items-center justify-center rounded-full lg:hidden",
            solid ? "text-navy-900" : "text-white",
          )}
          onClick={() => setMobileOpen((o) => !o)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <MobileMenu
            products={products}
            pathname={pathname}
            phone={phone}
            email={email}
            whatsapp={whatsapp}
            onQuote={() => {
              setMobileOpen(false);
              openQuote();
            }}
            onAppointment={() => {
              setMobileOpen(false);
              openAppointment();
            }}
          />
        )}
      </AnimatePresence>
    </header>
  );
}

function MobileMenu({
  products,
  pathname,
  phone,
  email,
  whatsapp,
  onQuote,
  onAppointment,
}: {
  products: ProductSummary[];
  pathname: string;
  phone: string;
  email: string;
  whatsapp: string;
  onQuote: () => void;
  onAppointment: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <motion.div
      id="mobile-menu"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-x-0 top-[72px] bottom-0 flex flex-col overflow-y-auto bg-white lg:hidden"
    >
      <nav aria-label="Mobile navigation" className="flex-1 px-5 pt-2 pb-6 sm:px-8">
        <ul className="divide-y divide-navy-900/8">
          {LINKS.map((link, i) => (
            <motion.li
              key={link.href}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.03 * i, duration: 0.25 }}
            >
              {link.dropdown ? (
                <div>
                  <div className="flex items-center">
                    <Link
                      href={link.href}
                      className={cn("flex min-h-14 flex-1 items-center text-lg font-semibold", isActive(pathname, link.href) ? "text-navy-600" : "text-navy-900")}
                    >
                      {link.label}
                    </Link>
                    <button
                      type="button"
                      className="inline-flex h-14 w-14 items-center justify-center text-navy-900"
                      onClick={() => setExpanded((e) => (e === "products" ? null : "products"))}
                      aria-expanded={expanded === "products"}
                      aria-label="Toggle product categories"
                    >
                      <ChevronDown className={cn("h-5 w-5 transition-transform", expanded === "products" && "rotate-180")} />
                    </button>
                  </div>
                  <AnimatePresence initial={false}>
                    {expanded === "products" && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-5 pb-5">
                          {PRODUCT_CATEGORIES.map((cat) => (
                            <div key={cat.value}>
                              <Link href={`/products?category=${cat.value}`} className="text-xs font-bold tracking-[0.16em] text-gold-600 uppercase">
                                {cat.label}
                              </Link>
                              <ul className="mt-2 grid gap-0.5">
                                {products
                                  .filter((p) => p.category === cat.value)
                                  .map((p) => (
                                    <li key={p.id}>
                                      <Link href={`/products/${p.slug}`} className="flex min-h-11 items-center border-l border-navy-900/10 pl-4 text-[15px] text-navy-900">
                                        {p.name}
                                      </Link>
                                    </li>
                                  ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  href={link.href}
                  className={cn("flex min-h-14 items-center text-lg font-semibold", isActive(pathname, link.href) ? "text-navy-600" : "text-navy-900")}
                  aria-current={isActive(pathname, link.href) ? "page" : undefined}
                >
                  {link.label}
                </Link>
              )}
            </motion.li>
          ))}
        </ul>
      </nav>

      <div className="sticky bottom-0 space-y-3 border-t border-navy-900/8 bg-salt px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8">
        <Button variant="primary" size="lg" className="w-full" onClick={onQuote}>
          Request a Quote
        </Button>
        <Button variant="outline" size="lg" className="w-full" onClick={onAppointment}>
          <CalendarDays className="h-4 w-4" /> Book an Appointment
        </Button>
        <div className="flex items-center justify-center gap-2 pt-1">
          <a href={telHref(phone)} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-navy-900/12 text-navy-900" aria-label={`Call ${phone}`}>
            <Phone className="h-4.5 w-4.5" />
          </a>
          <a href={`mailto:${email}`} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-navy-900/12 text-navy-900" aria-label={`Email ${email}`}>
            <Mail className="h-4.5 w-4.5" />
          </a>
          <a
            href={whatsappUrl(whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-navy-900/12 text-[#1f7a4d]"
            aria-label="Chat on WhatsApp"
          >
            <WhatsAppIcon className="h-4.5 w-4.5" />
          </a>
        </div>
      </div>
    </motion.div>
  );
}
