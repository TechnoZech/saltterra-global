"use client";

import { Copy, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { telHref } from "@/lib/utils";
import { whatsappUrl } from "@/lib/whatsapp";

async function copy(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  } catch {
    toast.error("Could not copy to clipboard");
  }
}

export function ContactActions({ name, email, phone, whatsappMessage }: { name: string; email: string; phone: string; whatsappMessage: string }) {
  const btn =
    "inline-flex h-9 items-center gap-1.5 rounded-[3px] border border-navy-900/15 bg-white px-3 text-[13px] font-semibold text-navy-900 hover:bg-navy-50";
  const hasPhone = Boolean(phone?.trim());
  const allDetails = [name, email, hasPhone ? phone : null].filter(Boolean).join("\n");
  return (
    <div className="flex flex-wrap gap-2">
      {hasPhone && (
        <a href={whatsappUrl(phone, whatsappMessage)} target="_blank" rel="noopener noreferrer" className={`${btn} border-emerald-600/30 text-emerald-800 hover:bg-emerald-50`}>
          <WhatsAppIcon className="h-4 w-4" /> WhatsApp
        </a>
      )}
      <a href={`mailto:${email}`} className={btn}>
        <Mail className="h-4 w-4" /> Email
      </a>
      {hasPhone && (
        <a href={telHref(phone)} className={btn}>
          <Phone className="h-4 w-4" /> Call
        </a>
      )}
      <button type="button" onClick={() => copy(email, "Email")} className={btn}>
        <Copy className="h-4 w-4" /> Copy email
      </button>
      {hasPhone && (
        <button type="button" onClick={() => copy(phone, "Phone number")} className={btn}>
          <Copy className="h-4 w-4" /> Copy phone
        </button>
      )}
      <button type="button" onClick={() => copy(allDetails, "Contact details")} className={btn} aria-label="Copy all contact details">
        <Copy className="h-4 w-4" /> Copy all
      </button>
    </div>
  );
}
