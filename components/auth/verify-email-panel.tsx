"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { AuthStatus, type AuthStatusState } from "@/components/auth/auth-status";

export function VerifyEmailPanel() {
  const [state, setState] = useState<AuthStatusState>("idle");

  function resend() {
    setState("loading");
    window.setTimeout(() => setState("prototype"), 650);
  }

  return (
    <AuthPageShell>
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 text-center shadow-2xl backdrop-blur-xl sm:p-8"
      >
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.07]">
          <MailCheck className="h-6 w-6 text-cyan-200" />
        </span>
        <p className="mt-5 text-xs font-medium uppercase tracking-[0.18em] text-cyan-200/55">
          Email verification
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white">Check your inbox</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-white/45">
          This preview explains the verification step once email authentication is connected.
          No verification email is sent by this prototype.
        </p>

        <button
          type="button"
          onClick={resend}
          disabled={state === "loading"}
          className="mt-6 flex h-12 w-full items-center justify-center rounded-2xl border border-white/10 bg-white/[0.035] text-sm font-semibold text-white/75 hover:bg-white/[0.07] hover:text-white disabled:cursor-wait disabled:opacity-60"
        >
          {state === "loading" ? "Preparing..." : "Resend verification email"}
        </button>

        <AuthStatus
          state={state}
          message="Prototype only: no verification email was sent."
        />

        <p className="mt-6 text-sm text-white/40">
          <Link href="/login" className="font-medium text-cyan-200 hover:text-cyan-100">
            Return to sign in
          </Link>
        </p>
      </motion.section>
    </AuthPageShell>
  );
}
