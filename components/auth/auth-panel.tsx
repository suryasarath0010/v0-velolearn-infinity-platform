"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Brain, CircleAlert, LockKeyhole, Mail } from "lucide-react";
import { FormEvent, useState } from "react";

interface AuthPanelProps {
  mode: "signup" | "login";
}

export function AuthPanel({ mode }: AuthPanelProps) {
  const isSignup = mode === "signup";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");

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
    setStatus("");

    if (Object.keys(nextErrors).length > 0) return;

    setStatus(
      "Authentication setup is required. Your details have not been submitted or stored.",
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10">
      <div className="fixed inset-0 -z-10 bg-[#050507]" />
      <div
        className="gradient-blob fixed -left-48 -top-48 h-[430px] w-[430px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(0, 255, 255, 0.08) 0%, transparent 70%)",
        }}
      />
      <div
        className="gradient-blob fixed -bottom-52 -right-48 h-[460px] w-[460px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(138, 43, 226, 0.12) 0%, transparent 70%)",
          animationDelay: "3s",
        }}
      />

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-white/45 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to VeloLearn
        </Link>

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

            <div>
              <label htmlFor="password" className="mb-2 block text-sm text-white/55">
                Password
              </label>
              <div
                className={`flex h-12 items-center gap-3 rounded-2xl border bg-black/20 px-3 transition-colors focus-within:border-violet-300/35 ${
                  errors.password ? "border-rose-400/40" : "border-white/10"
                }`}
              >
                <LockKeyhole className="h-4 w-4 shrink-0 text-white/30" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={isSignup ? "At least 8 characters" : "Your password"}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/20"
                />
              </div>
              {errors.password && (
                <p id="password-error" className="mt-1.5 text-xs text-rose-300">
                  {errors.password}
                </p>
              )}
            </div>

            {isSignup && (
              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-2 block text-sm text-white/55"
                >
                  Confirm password
                </label>
                <div
                  className={`flex h-12 items-center gap-3 rounded-2xl border bg-black/20 px-3 transition-colors focus-within:border-violet-300/35 ${
                    errors.confirmPassword
                      ? "border-rose-400/40"
                      : "border-white/10"
                  }`}
                >
                  <LockKeyhole className="h-4 w-4 shrink-0 text-white/30" />
                  <input
                    id="confirm-password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Repeat your password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={
                      errors.confirmPassword ? "confirm-password-error" : undefined
                    }
                    className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/20"
                  />
                </div>
                {errors.confirmPassword && (
                  <p
                    id="confirm-password-error"
                    className="mt-1.5 text-xs text-rose-300"
                  >
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            )}

            <motion.button
              type="submit"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              className="mt-2 flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400/90 via-blue-500/90 to-violet-500/90 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition-opacity hover:opacity-90"
            >
              {isSignup ? "Create account" : "Sign in"}
            </motion.button>
          </form>

          {status && (
            <div
              role="status"
              className="mt-4 flex gap-3 rounded-2xl border border-amber-300/15 bg-amber-300/[0.05] p-3"
            >
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
              <p className="text-xs leading-5 text-white/55">{status}</p>
            </div>
          )}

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
    </main>
  );
}
