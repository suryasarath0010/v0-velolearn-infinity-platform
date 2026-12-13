"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AuthShell, Field, MIN_PASSWORD_LENGTH, Notice, primaryButton } from "./auth-shell";

type Phase = "checking" | "ready" | "invalid" | "done";

export function ResetPasswordForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>(configured ? "checking" : "invalid");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  // The link in the email signs the person in for this one purpose. If there
  // is no session, the link was missing, used already, or expired.
  useEffect(() => {
    if (!configured) return;
    let cancelled = false;
    createClient()
      .auth.getUser()
      .then(({ data, error }) => {
        if (!cancelled) setPhase(!error && data.user ? "ready" : "invalid");
      })
      .catch(() => {
        if (!cancelled) setPhase("invalid");
      });
    return () => {
      cancelled = true;
    };
  }, [configured]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (password.length < MIN_PASSWORD_LENGTH)
      next.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    if (password !== confirm) next.confirm = "Passwords do not match.";
    setErrors(next);
    setFailure("");
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setFailure(
          /same|different/i.test(error.message)
            ? "Choose a password you haven't used before."
            : "We couldn't change your password. The link may have expired. Please request a new one.",
        );
        return;
      }
      // Sign out any other devices that were signed in with the old password.
      await supabase.auth.signOut({ scope: "others" }).catch(() => undefined);
      setPhase("done");
      window.setTimeout(() => {
        router.replace("/dashboard");
        router.refresh();
      }, 1500);
    } catch {
      setFailure("We couldn't reach the service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Choose a new password" backHref="/login" backLabel="Back to sign in">
      {phase === "checking" && <p className="text-sm text-white/50">Checking your link…</p>}

      {phase === "invalid" && (
        <>
          <Notice tone={configured ? "error" : "info"} testId="reset-invalid">
            {configured
              ? "This reset link is invalid or has expired."
              : "Accounts aren't set up on this deployment yet, so there is nothing to reset."}
          </Notice>
          {configured && (
            <p className="mt-4 text-sm text-white/50">
              <Link href="/forgot-password" className="text-violet-200 hover:text-cyan-200">
                Request a new link
              </Link>
            </p>
          )}
        </>
      )}

      {phase === "ready" && (
        <form noValidate onSubmit={submit} className="space-y-4">
          <Field
            id="password"
            label="New password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={setPassword}
            placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
            error={errors.password}
            icon={LockKeyhole}
          />
          <Field
            id="confirm-password"
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={setConfirm}
            placeholder="Repeat your password"
            error={errors.confirm}
            icon={LockKeyhole}
          />
          <button type="submit" disabled={busy} className={primaryButton}>
            {busy ? "Saving…" : "Save new password"}
          </button>
          {failure && <Notice tone="error">{failure}</Notice>}
        </form>
      )}

      {phase === "done" && (
        <Notice tone="success">Your password was changed. Taking you to your dashboard…</Notice>
      )}
    </AuthShell>
  );
}
