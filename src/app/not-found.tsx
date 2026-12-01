import Link from "next/link";

/** Fallback for URLs outside the website route group (e.g. unknown /admin paths). */
export default function RootNotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-salt px-6 text-center">
      <p className="text-sm font-semibold tracking-[0.2em] text-gold-600 uppercase">Error 404</p>
      <h1 className="mt-3 text-3xl font-bold text-navy-900">Page not found</h1>
      <Link href="/" className="mt-6 text-sm font-semibold text-navy-700 underline underline-offset-4">
        Back to SaltTerra Global
      </Link>
    </main>
  );
}
