"use client";

import { FormEvent, useState } from "react";
import { Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AuthShell, EMAIL_PATTERN, Field, Notice, primaryButton } from "./auth-shell";

export function ForgotPasswordForm({ configured }: { configured: boolean }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<{ tone: "info" | "success" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    setNotice(null);
    if (!value) return setError("Enter your email address.");
    if (!EMAIL_PATTERN.test(value)) return setError("Enter a valid email address.");
    setError("");

    if (!configured) {
      return setNotice({
        tone: "info",
        text: "Accounts aren't set up on this deployment yet, so there is nothing to reset.",
      });
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(value, {
        redirectTo: `${window.location.origin}/auth/confirm?next=/reset-password`,
      });
      if (resetError && /rate|seconds|too many/i.test(resetError.message)) {
        setNotice({ tone: "error", text: "Too many requests. Please wait a little and try again." });
      } else {
        // Same message whether or not the address has an account.
        setNotice({
          tone: "success",
          text: "If an account exists for that address, we've sent a link to reset the password.",
        });
      }
    } catch {
      setNotice({ tone: "error", text: "We couldn't reach the service. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Reset your password" backHref="/login" backLabel="Back to sign in">
      <p className="text-sm leading-6 text-white/50">
        Enter the email you signed up with and we&apos;ll send you a link to choose a new password.
      </p>
      <form noValidate onSubmit={submit} className="mt-5 space-y-4">
        <Field
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          error={error}
          icon={Mail}
        />
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy ? "Sending…" : "Send reset link"}
        </button>
      </form>
      {notice && <Notice tone={notice.tone} testId="auth-notice">{notice.text}</Notice>}
    </AuthShell>
  );
}
