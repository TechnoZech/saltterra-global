import { BadgeCheck, ExternalLink, FileText } from "lucide-react";
import Image from "next/image";
import { certificateValidity } from "@/lib/certificates";
import { cn, formatDate } from "@/lib/utils";
import type { CertificateDTO } from "@/types";

const VALIDITY_STYLES = {
  valid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  expiring: "bg-amber-50 text-amber-800 border-amber-200",
  expired: "bg-red-50 text-red-800 border-red-200",
  none: "",
} as const;

const VALIDITY_LABELS = { valid: "Valid", expiring: "Renewal due", expired: "Expired", none: "" } as const;

export function CertificateCard({ certificate: c, compact = false }: { certificate: CertificateDTO; compact?: boolean }) {
  const validity = certificateValidity(c.expiryDate);
  const isImage = c.fileType === "image" && c.file?.url;
  return (
    <article className="group flex h-full flex-col border border-navy-900/10 bg-white transition-shadow duration-300 hover:shadow-[0_20px_40px_-28px_rgba(16,44,70,0.45)]">
      {!compact && isImage && (
        <div className="relative aspect-[4/3] overflow-hidden border-b border-navy-900/10 bg-mist">
          <Image src={c.file!.url} alt={c.file?.alt || c.title} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-contain p-4" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <BadgeCheck className="h-7 w-7 shrink-0 text-gold-600" strokeWidth={1.5} aria-hidden />
          {validity !== "none" && (
            <span className={cn("rounded-[2px] border px-2 py-0.5 text-xs font-semibold", VALIDITY_STYLES[validity])}>
              {VALIDITY_LABELS[validity]}
            </span>
          )}
        </div>
        {c.type && <p className="mt-5 text-xs font-semibold tracking-[0.16em] text-gold-600 uppercase">{c.type}</p>}
        <h3 className="mt-1.5 text-lg leading-snug font-bold text-navy-900">{c.title}</h3>
        {c.issuingAuthority && <p className="mt-1 text-sm text-muted">{c.issuingAuthority}</p>}
        {!compact && c.description && <p className="mt-3 text-sm leading-relaxed text-muted">{c.description}</p>}

        {(c.certificateNumber || c.issueDate || c.expiryDate) && (
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-navy-900/8 pt-4 text-sm">
            {c.certificateNumber && (
              <div className="col-span-2">
                <dt className="text-xs text-muted">Certificate no.</dt>
                <dd className="font-semibold break-all text-navy-900">{c.certificateNumber}</dd>
              </div>
            )}
            {c.issueDate && (
              <div>
                <dt className="text-xs text-muted">Issued</dt>
                <dd className="font-semibold text-navy-900">{formatDate(c.issueDate)}</dd>
              </div>
            )}
            {c.expiryDate && (
              <div>
                <dt className="text-xs text-muted">Valid until</dt>
                <dd className="font-semibold text-navy-900">{formatDate(c.expiryDate)}</dd>
              </div>
            )}
          </dl>
        )}

        {c.file?.url && (
          <a
            href={c.file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-navy-800 hover:text-navy-950"
          >
            {c.fileType === "pdf" ? <FileText className="h-4 w-4" aria-hidden /> : <ExternalLink className="h-4 w-4" aria-hidden />}
            View certificate
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>
    </article>
  );
}
