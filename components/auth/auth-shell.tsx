"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Brain, CircleAlert, CircleCheck, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function AuthShell({
  title,
  children,
  backHref = "/",
  backLabel = "Back to VeloLearn",
}: {
  title: string;
  children: ReactNode;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-5 py-10">
      <div className="fixed inset-0 -z-10 bg-[#050507]" />
      <div
        className="gradient-blob fixed -left-48 -top-48 h-[430px] w-[430px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(0, 255, 255, 0.08) 0%, transparent 70%)" }}
      />
      <div
        className="gradient-blob fixed -bottom-52 -right-48 h-[460px] w-[460px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(138, 43, 226, 0.12) 0%, transparent 70%)", animationDelay: "3s" }}
      />
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <Link
          href={backHref}
          className="mb-6 inline-flex items-center gap-2 text-sm text-white/45 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {backLabel}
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
              <h1 className="mt-1 text-2xl font-bold text-white">{title}</h1>
            </div>
          </div>
          {children}
        </div>
      </motion.section>
    </main>
  );
}

export function Field({
  id,
  label,
  type,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  icon: Icon,
}: {
  id: string;
  label: string;
  type: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  icon: LucideIcon;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-white/55">
        {label}
      </label>
      <div
        className={`flex h-12 items-center gap-3 rounded-2xl border bg-black/20 px-3 transition-colors focus-within:border-cyan-300/35 ${
          error ? "border-rose-400/40" : "border-white/10"
        }`}
      >
        <Icon className="h-4 w-4 shrink-0 text-white/30" />
        <input
          id={id}
          name={id}
          type={type}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/20"
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}

export function Notice({
  tone,
  children,
  testId,
}: {
  tone: "info" | "success" | "error";
  children: ReactNode;
  testId?: string;
}) {
  const styles = {
    info: "border-amber-300/15 bg-amber-300/[0.05] text-amber-100/80",
    success: "border-emerald-300/20 bg-emerald-300/[0.06] text-emerald-100/85",
    error: "border-rose-400/25 bg-rose-400/[0.06] text-rose-100/85",
  }[tone];
  const Icon = tone === "success" ? CircleCheck : CircleAlert;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      data-testid={testId}
      className={`mt-4 flex gap-3 rounded-2xl border p-3 ${styles}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="text-xs leading-5">{children}</p>
    </div>
  );
}

export const primaryButton =
  "mt-2 flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400/90 via-blue-500/90 to-violet-500/90 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 8;
