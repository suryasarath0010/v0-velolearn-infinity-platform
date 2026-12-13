"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Brain, Mail } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { AuthStatus, type AuthStatusState } from "@/components/auth/auth-status";
import { PasswordField } from "@/components/auth/password-field";
import { ProviderButtons } from "@/components/auth/provider-buttons";
import { getAuthClient } from "@/lib/auth/client";
import type { AuthProvider } from "@/lib/auth/types";
import { MIN_PASSWORD_LENGTH, validateEmail, validateNewPassword } from "@/lib/auth/validation";

interface AuthPanelProps {
  mode: "signup" | "login";
  configured: boolean;
  providers: AuthProvider[];
  next: string;
  callbackError?: string;
}

const callbackMessages: Record<string, string> = {
  link_invalid: "That link is invalid or has expired. Please try again.",
  not_configured: "Accounts aren't set up on this deployment yet.",
  oauth_cancelled: "Sign-in was cancelled. You can try again whenever you're ready.",
  oauth_email:
    "That provider didn't share a verified email address. Verify your email with them, or sign in with email and password.",
  oauth_failed: "We couldn't sign you in with that provider. Please try again.",
};

export function AuthPanel({ mode, configured, providers, next, callbackError }: AuthPanelProps) {
  const router = useRouter();
  const auth = useMemo(() => getAuthClient(configured), [configured]);
  const isSignup = mode === "signup";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ state: AuthStatusState; message?: string }>(
    callbackError
      ? { state: "error", message: callbackMessages[callbackError] ?? "Something went wrong. Please try again." }
      : { state: "idle" },
  );
  const busy = status.state === "loading";

  // If someone presses Back from the provider's page, the browser can restore
  // this page frozen on "Opening sign-in…". Reset it so the buttons work.
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) setStatus({ state: "idle" });
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const emailError = validateEmail(email);
    if (emailError) nextErrors.email = emailError;

    if (isSignup) {
      const passwordError = validateNewPassword(password);
      if (passwordError) nextErrors.password = passwordError;
      if (!confirmPassword) nextErrors.confirmPassword = "Confirm your password.";
      else if (password !== confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
    } else if (!password) {
      nextErrors.password = "Enter your password.";
    }

    setErrors(nextErrors);
    setStatus({ state: "idle" });
    if (Object.keys(nextErrors).length > 0) return;

    if (!configured) {
      setStatus({
        state: "info",
        message: "Accounts aren't set up on this deployment yet. Your details were not sent anywhere.",
      });
      return;
    }

    setStatus({ state: "loading", message: isSignup ? "Creating your account…" : "Signing you in…" });
    const credentials = { email: email.trim(), password };
    const result = isSignup
      ? await auth.signUpWithEmail(credentials, next)
      : await auth.signInWithEmail(credentials, next);

    if (!result.ok) {
      setStatus({ state: "error", message: result.message });
      return;
    }
    if (result.needsEmailConfirmation) {
      try {
        window.sessionStorage.setItem("velolearn.pending-email", credentials.email);
      } catch {
        // Not essential; the verify page will ask for the address instead.
      }
      router.push("/verify-email");
      return;
    }
    router.replace(next);
    router.refresh();
  }

  async function handleProvider(provider: AuthProvider) {
    setStatus({ state: "loading", message: "Opening sign-in…" });
    const result = await auth.signInWithProvider(provider, next);
    if (!result.ok) setStatus({ state: "error", message: result.message });
  }

  return (
    <AuthPageShell>
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-violet-950/10 backdrop-blur-xl sm:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-300/20 bg-gradient-to-br from-cyan-300/10 to-violet-400/15 text-violet-200">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-cyan-200/55">VeloLearn</p>
              <h1 className="mt-1 text-2xl font-bold text-white">
                {isSignup ? "Create your account" : "Welcome back"}
              </h1>
            </div>
          </div>

          {!configured && (
            <div
              role="note"
              data-testid="auth-not-configured"
              className="mb-5 rounded-2xl border border-amber-300/15 bg-amber-300/[0.05] p-3 text-xs leading-5 text-amber-100/80"
            >
              Accounts aren&apos;t set up on this deployment yet, so you can&apos;t sign in or create an
              account right now. You can still explore the{" "}
              <Link href="/dashboard" className="underline">
                prototype dashboard
              </Link>
              .
            </div>
          )}

          {configured && providers.length > 0 && (
            <>
              <ProviderButtons providers={providers} disabled={busy} onSelect={handleProvider} />
              <div className="my-5 flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-white/[0.07]" />
                <span className="text-[10px] uppercase tracking-[0.16em] text-white/25">or continue with email</span>
                <span className="h-px flex-1 bg-white/[0.07]" />
              </div>
            </>
          )}

          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm text-white/55">
                Email address
              </label>
              <div
                className={`flex h-12 items-center gap-3 rounded-2xl border bg-black/20 px-3 transition-colors focus-within:border-cyan-300/35 ${
                  errors.email ? "border-rose-400/40" : "border-white/10"
                }`}
              >
                <Mail className="h-4 w-4 shrink-0 text-white/30" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/20"
                />
              </div>
              {errors.email && (
                <p id="email-error" className="mt-1.5 text-xs text-rose-300">
                  {errors.email}
                </p>
              )}
            </div>

            <PasswordField
              id="password"
              label="Password"
              value={password}
              onChange={setPassword}
              error={errors.password}
              autoComplete={isSignup ? "new-password" : "current-password"}
              placeholder={isSignup ? `At least ${MIN_PASSWORD_LENGTH} characters` : "Your password"}
            />

            {isSignup && (
              <PasswordField
                id="confirm-password"
                label="Confirm password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                error={errors.confirmPassword}
                autoComplete="new-password"
                placeholder="Repeat your password"
              />
            )}

            {!isSignup && (
              <div className="flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-cyan-200/70 transition-colors hover:text-cyan-200"
                >
                  Forgot password?
                </Link>
              </div>
            )}

            <motion.button
              type="submit"
              disabled={busy}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              className="mt-2 flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400/90 via-blue-500/90 to-violet-500/90 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
            </motion.button>
          </form>

          <AuthStatus state={status.state} message={status.message} />

          <p className="mt-6 text-center text-sm text-white/40">
            {isSignup ? "Already have an account?" : "New to VeloLearn?"}{" "}
            <Link
              href={isSignup ? "/login" : "/signup"}
              className="font-medium text-violet-200 transition-colors hover:text-cyan-200"
            >
              {isSignup ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </div>
      </motion.section>
    </AuthPageShell>
  );
}
