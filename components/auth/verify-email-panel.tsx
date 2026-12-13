"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { AuthStatus, type AuthStatusState } from "@/components/auth/auth-status";
import { getAuthClient } from "@/lib/auth/client";
import { validateEmail } from "@/lib/auth/validation";

function readPendingEmail(): string {
  try {
    return window.sessionStorage.getItem("velolearn.pending-email") ?? "";
  } catch {
    return "";
  }
}

export function VerifyEmailPanel({ configured }: { configured: boolean }) {
  const auth = useMemo(() => getAuthClient(configured), [configured]);
  // Read once in the browser; empty on the server, so nothing leaks into HTML.
  const [email, setEmail] = useState(() => (typeof window === "undefined" ? "" : readPendingEmail()));
  const [error, setError] = useState("");
  const [status, setStatus] = useState<{ state: AuthStatusState; message?: string }>({ state: "idle" });

  async function resend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateEmail(email);
    setError(problem ?? "");
    if (problem) return;
    if (!configured) {
      setStatus({ state: "info", message: "Accounts aren't set up on this deployment yet." });
      return;
    }
    setStatus({ state: "loading", message: "Sending…" });
    const result = await auth.resendVerificationEmail(email.trim());
    setStatus({ state: result.ok ? "success" : "error", message: result.message });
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
        <p className="mt-5 text-xs font-medium uppercase tracking-[0.18em] text-cyan-200/55">Email verification</p>
        <h1 className="mt-2 text-2xl font-bold text-white">Check your inbox</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-white/45">
          {configured
            ? "We sent a confirmation link to your email. Open it to finish creating your account. It can take a minute, and it may land in spam."
            : "Accounts aren't set up on this deployment yet, so no email is sent."}
        </p>

        <form noValidate onSubmit={resend} className="mt-6 space-y-3 text-left">
          <label htmlFor="verify-email" className="block text-sm text-white/55">
            Didn&apos;t get it? Send it again to
          </label>
          <input
            id="verify-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            aria-invalid={Boolean(error)}
            className="h-12 w-full rounded-2xl border border-white/10 bg-black/20 px-3 text-sm text-white outline-none placeholder:text-white/20 focus:border-cyan-300/35"
          />
          {error && <p className="text-xs text-rose-300">{error}</p>}
          <button
            type="submit"
            disabled={status.state === "loading"}
            className="flex h-12 w-full items-center justify-center rounded-2xl border border-white/10 bg-white/[0.035] text-sm font-semibold text-white/75 hover:bg-white/[0.07] hover:text-white disabled:cursor-wait disabled:opacity-60"
          >
            {status.state === "loading" ? "Sending…" : "Resend verification email"}
          </button>
        </form>

        <AuthStatus state={status.state} message={status.message} />

        <p className="mt-6 text-sm text-white/40">
          <Link href="/login" className="font-medium text-cyan-200 hover:text-cyan-100">
            Return to sign in
          </Link>
        </p>
      </motion.section>
    </AuthPageShell>
  );
}
