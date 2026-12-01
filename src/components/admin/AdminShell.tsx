"use client";

import {
  Award,
  CalendarDays,
  ExternalLink,
  Globe2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  Settings,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/brand/Logo";
import { apiFetch } from "@/lib/client-api";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquareQuote },
  { href: "/admin/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/certifications", label: "Certifications", icon: Award },
  { href: "/admin/export-capabilities", label: "Export Capabilities", icon: Globe2 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ admin, children }: { admin: { name: string; email: string }; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  async function signOut() {
    setSigningOut(true);
    try {
      await apiFetch("/api/admin/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
      setSigningOut(false);
    }
  }

  const nav = (
    <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
      <ul className="space-y-1">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                  active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white",
                )}
              >
                <item.icon className={cn("h-[18px] w-[18px]", active ? "text-gold-300" : "")} aria-hidden />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  const footer = (
    <div className="border-t border-white/10 p-4">
      <Link
        href="/"
        target="_blank"
        className="mb-3 flex items-center gap-2 rounded-md px-3 py-2 text-[13px] text-white/65 hover:bg-white/5 hover:text-white"
      >
        <ExternalLink className="h-4 w-4" aria-hidden /> View website
      </Link>
      <div className="flex items-center gap-3 px-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-500 text-sm font-bold text-navy-950">
          {admin.name.charAt(0).toUpperCase() || "A"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">{admin.name}</p>
          <p className="truncate text-xs text-white/50">{admin.email}</p>
        </div>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="rounded-md p-2 text-white/65 hover:bg-white/10 hover:text-white disabled:opacity-50"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-svh bg-[#f4f5f6]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-navy-950 lg:flex">
        <div className="flex h-16 items-center border-b border-white/10 px-6">
          <Link href="/admin/dashboard" aria-label="Admin dashboard">
            <Logo variant="white" compact />
          </Link>
        </div>
        {nav}
        {footer}
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-navy-900/10 bg-white px-4 lg:hidden">
        <Link href="/admin/dashboard" aria-label="Admin dashboard">
          <Logo compact />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-md text-navy-900 hover:bg-navy-50"
          aria-label="Open admin menu"
          aria-expanded={open}
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 animate-fade-in bg-navy-950/50" onClick={() => setOpen(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 flex w-[84%] max-w-xs flex-col bg-navy-950 shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-white/10 px-5">
              <Logo variant="white" compact />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-md text-white/80 hover:bg-white/10"
                aria-label="Close admin menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}

      <main className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
