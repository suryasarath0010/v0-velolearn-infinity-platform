"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Brain, Mail } from "lucide-react";
import { FormEvent, useState } from "react";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { AuthStatus } from "@/components/auth/auth-status";
import { PasswordField } from "@/components/auth/password-field";
import { ProviderButtons } from "@/components/auth/provider-buttons";

interface AuthPanelProps {
  mode: "signup" | "login";
}

export function AuthPanel({ mode }: AuthPanelProps) {
  const isSignup = mode === "signup";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "prototype">("idle");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      nextErrors.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Enter your password.";
    } else if (isSignup && password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    if (isSignup) {
      if (!confirmPassword) {
        nextErrors.confirmPassword = "Confirm your password.";
      } else if (password !== confirmPassword) {
        nextErrors.confirmPassword = "Passwords do not match.";
      }
    }

    setErrors(nextErrors);
    setStatus("idle");

    if (Object.keys(nextErrors).length > 0) return;

    setStatus("loading");
    window.setTimeout(() => setStatus("prototype"), 650);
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
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-cyan-200/55">
                VeloLearn
              </p>
              <h1 className="mt-1 text-2xl font-bold text-white">
                {isSignup ? "Create your account" : "Welcome back"}
              </h1>
            </div>
          </div>

          <ProviderButtons />

          <div className="my-5 flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-white/[0.07]" />
            <span className="text-[10px] uppercase tracking-[0.16em] text-white/25">
              or continue with email
            </span>
            <span className="h-px flex-1 bg-white/[0.07]" />
          </div>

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
              placeholder={isSignup ? "At least 8 characters" : "Your password"}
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
              disabled={status === "loading"}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              className="mt-2 flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400/90 via-blue-500/90 to-violet-500/90 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
            >
              {status === "loading"
                ? "Preparing..."
                : isSignup
                  ? "Create account"
                  : "Sign in"}
            </motion.button>
          </form>

          <AuthStatus state={status} />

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
