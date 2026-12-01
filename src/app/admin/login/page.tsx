import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/brand/Logo";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-navy-950 px-4 py-12">
      <div
        className="absolute inset-0 -z-10 opacity-[0.08]"
        style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "22px 22px" }}
        aria-hidden
      />
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo variant="white" />
        </div>
        <div className="rounded-md bg-salt p-6 shadow-2xl sm:p-8">
          <h1 className="text-xl font-bold text-navy-900">Admin sign in</h1>
          <p className="mt-1 text-sm text-muted">Authorised SaltTerra Global staff only.</p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
