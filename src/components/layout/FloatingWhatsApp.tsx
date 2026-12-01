import { WhatsAppIcon } from "@/components/brand/SocialIcons";
import { whatsappUrl } from "@/lib/whatsapp";

export function FloatingWhatsApp({ number }: { number: string }) {
  if (!number) return null;
  return (
    <a
      href={whatsappUrl(number, "Hello SaltTerra Global, I would like to discuss a salt requirement.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with SaltTerra Global on WhatsApp"
      className="group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#1f7a4d] text-white shadow-[0_10px_30px_-8px_rgba(16,44,70,0.5)] transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon className="h-7 w-7" />
      <span className="pointer-events-none absolute right-full mr-3 hidden rounded-[3px] bg-navy-950 px-3 py-1.5 text-[13px] font-medium whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100 sm:block">
        Chat on WhatsApp
      </span>
    </a>
  );
}
