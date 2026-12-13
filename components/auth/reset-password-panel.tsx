"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { AuthStatus, type AuthStatusState } from "@/components/auth/auth-status";
import { PasswordField } from "@/components/auth/password-field";
import { getAuthClient } from "@/lib/auth/client";
import { MIN_PASSWORD_LENGTH, validateNewPassword } from "@/lib/auth/validation";

type Phase = "checking" | "ready" | "invalid" | "done";

export function ResetPasswordPanel({ configured }: { configured: boolean }) {
  const router = useRouter();
  const auth = useMemo(() => getAuthClient(configured), [configured]);
  const [phase, setPhase] = useState<Phase>(configured ? "checking" : "invalid");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ state: AuthStatusState; message?: string }>({ state: "idle" });

  // The emailed link signs the person in for this one purpose. With no
  // session the link was missing, already used, or has expired.
  useEffect(() => {
    if (!configured) return;
    let cancelled = false;
    auth.hasSession().then((has) => {
      if (!cancelled) setPhase(has ? "ready" : "invalid");
    });
    return () => {
      cancelled = true;
    };
  }, [auth, configured]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const problem = validateNewPassword(password);
    if (problem) nextErrors.password = problem;
    if (!confirmPassword) nextErrors.confirmPassword = "Confirm your new password.";
    else if (password !== confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
    setErrors(nextErrors);
    setStatus({ state: "idle" });
    if (Object.keys(nextErrors).length > 0) return;

    setStatus({ state: "loading", message: "Saving…" });
    const result = await auth.updatePassword(password);
    if (!result.ok) {
      setStatus({ state: "error", message: result.message });
      return;
    }
    setPhase("done");
    window.setTimeout(() => {
      router.replace("/dashboard");
      router.refresh();
    }, 1500);
  }

  return (
    <AuthPageShell>
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-xl sm:p-8"
      >
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-cyan-200/55">Password reset</p>
        <h1 className="mt-2 text-2xl font-bold text-white">Choose a new password</h1>

        {phase === "checking" && <p className="mt-4 text-sm text-white/50">Checking your link…</p>}

        {phase === "invalid" && (
          <>
            <AuthStatus
              testId="reset-invalid"
              state={configured ? "error" : "info"}
              message={
                configured
                  ? "This reset link is invalid or has expired."
                  : "Accounts aren't set up on this deployment yet, so there is nothing to reset."
              }
            />
            {configured && (
              <p className="mt-4 text-sm">
                <Link href="/forgot-password" className="font-medium text-cyan-200 hover:text-cyan-100">
                  Request a new link
                </Link>
              </p>
            )}
          </>
        )}

        {phase === "ready" && (
          <form noValidate onSubmit={submit} className="mt-6 space-y-4">
            <PasswordField
              id="new-password"
              label="New password"
              value={password}
              onChange={setPassword}
              error={errors.password}
              autoComplete="new-password"
              placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
            />
            <PasswordField
              id="confirm-new-password"
              label="Confirm new password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              error={errors.confirmPassword}
              autoComplete="new-password"
              placeholder="Repeat your new password"
            />
            <button
              type="submit"
              disabled={status.state === "loading"}
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400/90 via-blue-500/90 to-violet-500/90 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60"
            >
              {status.state === "loading" ? "Saving…" : "Update password"}
            </button>
            <AuthStatus state={status.state} message={status.message} />
          </form>
        )}

        {phase === "done" && (
          <AuthStatus state="success" message="Your password was changed. Taking you to your dashboard…" />
        )}

        <p className="mt-6 text-center text-sm text-white/40">
          <Link href="/login" className="font-medium text-cyan-200 hover:text-cyan-100">
            Return to sign in
          </Link>
        </p>
      </motion.section>
    </AuthPageShell>
  );
}
