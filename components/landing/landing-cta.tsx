"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

export function LandingCTA() {
  return (
    <section className="px-5 py-24 sm:px-6 lg:px-8 lg:py-32">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative mx-auto max-w-7xl overflow-hidden rounded-[28px] border border-white/[0.10] bg-gradient-to-br from-cyan-400/[0.055] via-white/[0.025] to-purple-500/[0.08] px-6 py-16 text-center sm:px-10 lg:px-16 lg:py-20"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(0,255,255,0.10),transparent_42%)]"
        />
        <span className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.07]">
          <Sparkles className="h-5 w-5 text-cyan-300" />
        </span>
        <h2 className="relative mx-auto mt-7 max-w-3xl text-balance text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Turn curiosity into understanding.
        </h2>
        <p className="relative mx-auto mt-5 max-w-xl text-sm leading-7 text-white/48 sm:text-base">
          Start a learning conversation and explore VeloLearn&apos;s workspace,
          modes, and study actions.
        </p>
        <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/signup"
            className="group flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-black transition-colors hover:bg-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            Create an account
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/login"
            className="flex h-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-6 text-sm font-semibold text-white/75 transition-colors hover:border-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            Sign in
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
