"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { AuthStatus, type AuthStatusState } from "@/components/auth/auth-status";
import { PasswordField } from "@/components/auth/password-field";

export function ResetPasswordPanel() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<AuthStatusState>("idle");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = "Confirm your new password.";
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setState("loading");
    window.setTimeout(() => setState("prototype"), 650);
  }

  return (
    <AuthPageShell>
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-xl sm:p-8"
      >
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-cyan-200/55">
          Password reset
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white">Choose a new password</h1>
        <p className="mt-3 text-sm leading-6 text-white/45">
          This is a prototype reset screen. It has no reset token or provider connection.
        </p>

        <form noValidate onSubmit={submit} className="mt-6 space-y-4">
          <PasswordField
            id="new-password"
            label="New password"
            value={password}
            onChange={setPassword}
            error={errors.password}
            autoComplete="new-password"
            placeholder="At least 8 characters"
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
            disabled={state === "loading"}
            className="flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400/90 via-blue-500/90 to-violet-500/90 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60"
          >
            {state === "loading" ? "Preparing..." : "Update password"}
          </button>
        </form>

        <AuthStatus
          state={state}
          message="Prototype only: no password was changed and no session was created."
        />

        <p className="mt-6 text-center text-sm text-white/40">
          <Link
            href="/login"
            className="font-medium text-cyan-200 hover:text-cyan-100"
          >
            Return to sign in
          </Link>
        </p>
      </motion.section>
    </AuthPageShell>
  );
}
