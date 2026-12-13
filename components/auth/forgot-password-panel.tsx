"use client";

import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { AuthStatus, type AuthStatusState } from "@/components/auth/auth-status";
import { getAuthClient } from "@/lib/auth/client";
import { validateEmail } from "@/lib/auth/validation";

export function ForgotPasswordPanel({ configured }: { configured: boolean }) {
  const auth = useMemo(() => getAuthClient(configured), [configured]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<{ state: AuthStatusState; message?: string }>({ state: "idle" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateEmail(email);
    setError(problem ?? "");
    setStatus({ state: "idle" });
    if (problem) return;

    if (!configured) {
      setStatus({
        state: "info",
        message: "Accounts aren't set up on this deployment yet, so there is nothing to reset.",
      });
      return;
    }
    setStatus({ state: "loading", message: "Sending…" });
    const result = await auth.requestPasswordReset(email.trim());
    setStatus({ state: result.ok ? "success" : "error", message: result.message });
  }

  return (
    <AuthPageShell>
      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-cyan-200/55">Account recovery</p>
        <h1 className="mt-2 text-2xl font-bold text-white">Reset your password</h1>
        <p className="mt-3 text-sm leading-6 text-white/45">
          Enter the email you signed up with and we&apos;ll send you a link to choose a new password.
        </p>

        <form noValidate onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="recovery-email" className="mb-2 block text-sm text-white/55">Email address</label>
            <div className={`flex h-12 items-center gap-3 rounded-2xl border bg-black/20 px-3 ${error ? "border-rose-400/40" : "border-white/10"}`}>
              <Mail className="h-4 w-4 text-white/30" />
              <input
                id="recovery-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "recovery-email-error" : undefined}
                placeholder="you@example.com"
                className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/20"
              />
            </div>
            {error && <p id="recovery-email-error" className="mt-1.5 text-xs text-rose-300">{error}</p>}
          </div>
          <button
            type="submit"
            disabled={status.state === "loading"}
            className="flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400/90 via-blue-500/90 to-violet-500/90 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60"
          >
            {status.state === "loading" ? "Sending…" : "Send reset link"}
          </button>
        </form>

        <AuthStatus state={status.state} message={status.message} />

        <p className="mt-6 text-center text-sm text-white/40">
          Remembered it?{" "}
          <Link href="/login" className="font-medium text-cyan-200 hover:text-cyan-100">Back to sign in</Link>
        </p>
      </motion.section>
    </AuthPageShell>
  );
}
