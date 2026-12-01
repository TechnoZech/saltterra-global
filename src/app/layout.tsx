import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { Toaster } from "sonner";
import "react-day-picker/style.css";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SaltTerra Global — Salt Exporter from Kutch, Gujarat, India",
    template: "%s | SaltTerra Global",
  },
  description:
    "SaltTerra Global is a salt trading and export company in Gandhidham, Kutch, Gujarat, supplying edible, industrial and tablet salt to international buyers.",
  applicationName: "SaltTerra Global",
  keywords: [
    "salt exporter in India",
    "salt supplier in Gujarat",
    "edible salt exporter",
    "industrial salt supplier",
    "tablet salt supplier",
    "bulk salt supplier India",
    "salt export from Kutch",
  ],
  openGraph: {
    type: "website",
    siteName: "SaltTerra Global",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#102C46",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} h-full`} data-scroll-behavior="smooth">
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            classNames: {
              toast: "!rounded-[4px] !border-navy-900/10 !font-sans",
              title: "!text-navy-900 !font-semibold",
            },
          }}
        />
      </body>
    </html>
  );
}
