"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LockKeyhole, Mail } from "lucide-react";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { OAuthProvider } from "@/lib/supabase/config";
import {
  AuthShell,
  EMAIL_PATTERN,
  Field,
  MIN_PASSWORD_LENGTH,
  Notice,
  primaryButton,
} from "./auth-shell";

interface AuthPanelProps {
  mode: "signup" | "login";
  configured: boolean;
  providers: OAuthProvider[];
  next: string;
  callbackError?: string;
}

const providerLabels: Record<OAuthProvider, string> = {
  google: "Google",
  github: "GitHub",
  apple: "Apple",
};

const callbackMessages: Record<string, string> = {
  link_invalid: "That link is invalid or has expired. Please try again.",
  not_configured: "Accounts aren't set up on this deployment yet.",
};

export function AuthPanel({ mode, configured, providers, next, callbackError }: AuthPanelProps) {
  const router = useRouter();
  const isSignup = mode === "signup";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<{ tone: "info" | "success" | "error"; text: string } | null>(
    callbackError
      ? { tone: "error", text: callbackMessages[callbackError] ?? "Something went wrong. Please try again." }
      : null,
  );
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const normalizedEmail = email.trim();

    if (!normalizedEmail) nextErrors.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(normalizedEmail)) nextErrors.email = "Enter a valid email address.";

    if (!password) nextErrors.password = "Enter your password.";
    else if (isSignup && password.length < MIN_PASSWORD_LENGTH)
      nextErrors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;

    if (isSignup) {
      if (!confirmPassword) nextErrors.confirmPassword = "Confirm your password.";
      else if (password !== confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    setNotice(null);
    if (Object.keys(nextErrors).length > 0) return;

    if (!configured) {
      setNotice({
        tone: "info",
        text: "Accounts aren't set up on this deployment yet. Your details were not sent anywhere.",
      });
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(next)}`,
          },
        });
        if (error) {
          setNotice({ tone: "error", text: signupError(error.message) });
        } else if (data.session) {
          router.replace(next);
          router.refresh();
        } else {
          // Same message whether or not the address already has an account.
          setNotice({
            tone: "success",
            text: "Check your email. If this address can be used, we've sent a link to confirm it. You need to confirm before you can sign in.",
          });
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) {
          setNotice({ tone: "error", text: loginError(error.message) });
        } else {
          router.replace(next);
          router.refresh();
        }
      }
    } catch {
      setNotice({ tone: "error", text: "We couldn't reach the sign-in service. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  async function oauth(provider: OAuthProvider) {
    setNotice(null);
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
      if (error) {
        setNotice({ tone: "error", text: `We couldn't start ${providerLabels[provider]} sign-in.` });
        setBusy(false);
      }
    } catch {
      setNotice({ tone: "error", text: "We couldn't reach the sign-in service. Please try again." });
      setBusy(false);
    }
  }

  return (
    <AuthShell title={isSignup ? "Create your account" : "Welcome back"}>
      {!configured && (
        <Notice tone="info" testId="auth-not-configured">
          Accounts aren&apos;t set up on this deployment yet, so you can&apos;t sign in or create an
          account right now. You can still explore the{" "}
          <Link href="/dashboard" className="underline">
            prototype dashboard
          </Link>
          .
        </Notice>
      )}

      {configured && providers.length > 0 && (
        <div className="mb-5 mt-1 space-y-3">
          {providers.map((provider) => (
            <button
              key={provider}
              type="button"
              disabled={busy}
              onClick={() => oauth(provider)}
              className="flex h-12 w-full items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] text-sm font-medium text-white transition-colors hover:border-cyan-300/35 disabled:opacity-50"
            >
              Continue with {providerLabels[provider]}
            </button>
          ))}
          <p className="text-center text-xs text-white/35">or use your email</p>
        </div>
      )}

      <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-4">
        <Field
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          error={errors.email}
          icon={Mail}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          value={password}
          onChange={setPassword}
          placeholder={isSignup ? `At least ${MIN_PASSWORD_LENGTH} characters` : "Your password"}
          error={errors.password}
          icon={LockKeyhole}
        />
        {isSignup && (
          <Field
            id="confirm-password"
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            placeholder="Repeat your password"
            error={errors.confirmPassword}
            icon={LockKeyhole}
          />
        )}
        {!isSignup && (
          <div className="text-right">
            <Link href="/forgot-password" className="text-xs text-violet-200 hover:text-cyan-200">
              Forgot password?
            </Link>
          </div>
        )}
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
        </button>
      </form>

      {notice && <Notice tone={notice.tone} testId="auth-notice">{notice.text}</Notice>}

      <p className="mt-6 text-center text-sm text-white/40">
        {isSignup ? "Already have an account?" : "New to VeloLearn?"}{" "}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className="font-medium text-violet-200 transition-colors hover:text-cyan-200"
        >
          {isSignup ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </AuthShell>
  );
}

function loginError(message: string): string {
  if (/not confirmed/i.test(message)) {
    return "Please confirm your email first. Check your inbox for the link we sent.";
  }
  // Deliberately vague: never reveal whether an email has an account.
  return "That email and password don't match. Please try again.";
}

function signupError(message: string): string {
  if (/password/i.test(message)) {
    return "That password isn't strong enough. Try a longer one with a mix of characters.";
  }
  if (/rate|too many|seconds/i.test(message)) {
    return "Too many attempts. Please wait a little and try again.";
  }
  return "We couldn't create your account. Please check your details and try again.";
}
