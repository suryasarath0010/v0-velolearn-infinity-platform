import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export function AuthPageShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10">
      <div className="fixed inset-0 -z-10 bg-[#050507]" />
      <div
        aria-hidden="true"
        className="gradient-blob fixed -left-48 -top-48 h-[430px] w-[430px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(0, 255, 255, 0.08) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="gradient-blob fixed -bottom-52 -right-48 h-[460px] w-[460px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(138, 43, 226, 0.12) 0%, transparent 70%)",
          animationDelay: "3s",
        }}
      />

      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 rounded-lg text-sm text-white/45 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to VeloLearn
        </Link>
        {children}
      </div>
    </main>
  );
}
