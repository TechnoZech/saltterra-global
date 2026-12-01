"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check, Copy, MessageCircle } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button, buttonClasses } from "@/components/ui/Button";

export function SuccessPanel({
  title,
  message,
  referenceLabel,
  referenceId,
  whatsappHref,
  onClose,
  children,
}: {
  title: string;
  message: ReactNode;
  referenceLabel: string;
  referenceId: string;
  whatsappHref: string;
  onClose: () => void;
  children?: ReactNode;
}) {
  const reduce = useReducedMotion();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(referenceId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="py-2 text-center sm:py-4" role="status" aria-live="polite">
      <motion.div
        initial={reduce ? false : { scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-navy-900 text-white"
      >
        <motion.svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" aria-hidden>
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.2, duration: 0.45, ease: "easeOut" }}
          />
        </motion.svg>
      </motion.div>
      <h3 className="mt-6 text-xl font-bold sm:text-2xl">{title}</h3>
      <div className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-muted">{message}</div>

      <div className="mx-auto mt-6 inline-flex items-center gap-3 rounded-[3px] border border-navy-900/12 bg-white px-4 py-2.5">
        <span className="text-xs font-semibold tracking-wider text-muted uppercase">{referenceLabel}</span>
        <span className="font-mono text-[15px] font-semibold text-navy-900">{referenceId}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex h-8 w-8 items-center justify-center rounded text-muted hover:bg-navy-50 hover:text-navy-900"
          aria-label={copied ? "Reference copied" : "Copy reference ID"}
        >
          {copied ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>

      {children}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses("primary", "lg", "bg-[#1f7a4d] hover:bg-[#186640]")}
        >
          <MessageCircle className="h-5 w-5" aria-hidden />
          Continue on WhatsApp
        </a>
        <Button variant="outline" size="lg" onClick={onClose}>
          Close
        </Button>
      </div>
      <p className="mt-4 text-xs text-muted">WhatsApp opens in a new tab with your submitted details pre-filled.</p>
    </div>
  );
}
