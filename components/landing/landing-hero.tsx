"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BrainCircuit,
  Check,
  Lightbulb,
  MessageCircle,
  Sparkles,
} from "lucide-react";

const promptItems = [
  "Explain this simply",
  "Guide me with questions",
  "Help me study",
];

export function LandingHero() {
  return (
    <section className="relative flex min-h-[780px] items-center overflow-hidden px-5 pb-16 pt-28 sm:px-6 lg:min-h-[860px] lg:px-8 lg:pb-20 lg:pt-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[68%] top-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-400/[0.07]"
      >
        <div className="absolute inset-[58px] rounded-full border border-purple-400/[0.08]" />
        <div className="absolute inset-[116px] rounded-full border border-white/[0.055]" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-auto max-w-3xl text-center lg:mx-0 lg:text-left"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 text-xs font-medium text-white/55 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            A learning companion for every kind of learner
          </div>

          <h1 className="text-balance text-[3.25rem] font-black leading-[0.94] tracking-[-0.055em] text-white sm:text-7xl lg:text-[5.25rem]">
            Learn Anything.
            <span className="mt-2 block bg-gradient-to-r from-cyan-300 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
              Understand Everything.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-xl text-pretty text-base leading-7 text-white/55 sm:text-lg sm:leading-8 lg:mx-0">
            VeloLearn helps you ask better questions, explore complex ideas,
            study with intention, and build understanding that stays with you.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href="/signup"
              className="group flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-black transition-all hover:bg-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:w-auto"
            >
              Start learning
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="#experience"
              className="flex h-13 w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-5 text-sm font-semibold text-white/75 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:w-auto"
            >
              Explore the platform
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-white/38 lg:justify-start">
            {["General learning", "Study modes", "Socratic guidance"].map(
              (item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-cyan-400" />
                  {item}
                </span>
              ),
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-[680px] lg:mx-0"
        >
          <div className="absolute -inset-8 -z-10 rounded-[44px] bg-gradient-to-br from-cyan-500/[0.07] via-transparent to-purple-500/[0.08] blur-2xl" />

          <div className="overflow-hidden rounded-[26px] border border-white/[0.11] bg-[#090909]/95 shadow-[0_40px_100px_rgba(0,0,0,0.55)] backdrop-blur-xl">
            <div className="flex h-12 items-center justify-between border-b border-white/[0.08] px-4">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <div className="h-2.5 w-2.5 rounded-full bg-white/10" />
                <div className="h-2.5 w-2.5 rounded-full bg-white/[0.07]" />
              </div>
              <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.16em] text-white/35">
                Interface preview
              </span>
            </div>

            <div className="grid min-h-[430px] grid-cols-[74px_1fr] sm:grid-cols-[150px_1fr]">
              <aside className="border-r border-white/[0.08] p-2 sm:p-3">
                <div className="mb-3 hidden items-center justify-between px-1 sm:flex">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-white/30">
                    History
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-md border border-white/[0.08] text-white/45">
                    +
                  </span>
                </div>
                {[true, false, false].map((active, index) => (
                  <div
                    key={index}
                    className={`mb-1.5 rounded-lg px-2 py-2 ${
                      active
                        ? "bg-gradient-to-r from-cyan-500/10 to-purple-500/[0.07]"
                        : ""
                    }`}
                  >
                    <div
                      className={`h-1.5 rounded-full ${
                        active ? "w-11 bg-white/55" : "w-8 bg-white/20"
                      }`}
                    />
                    <div className="mt-1.5 hidden h-1 w-16 rounded-full bg-white/[0.07] sm:block" />
                  </div>
                ))}
              </aside>

              <div className="flex min-w-0 flex-col">
                <div className="flex h-14 items-center justify-between border-b border-white/[0.07] px-3 sm:px-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-purple-400/15 bg-purple-400/[0.07]">
                      <BrainCircuit className="h-4 w-4 text-purple-300" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-white sm:text-sm">
                        Learning workspace
                      </p>
                      <p className="text-[9px] text-white/30 sm:text-[10px]">
                        Study &amp; Teaching
                      </p>
                    </div>
                  </div>
                  <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
                </div>

                <div className="flex-1 px-3 py-5 sm:px-5">
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-md bg-cyan-400 px-3.5 py-3 text-[11px] leading-5 text-black sm:text-xs">
                    Explain why the same data can tell different stories.
                  </div>

                  <div className="mt-4 flex max-w-[92%] gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-purple-400/15 bg-purple-400/[0.07]">
                      <Sparkles className="h-3.5 w-3.5 text-purple-300" />
                    </span>
                    <div className="rounded-2xl rounded-tl-md border border-white/[0.08] bg-white/[0.035] px-3.5 py-3">
                      <p className="text-[11px] leading-5 text-white/75 sm:text-xs sm:leading-6">
                        Context changes how a pattern is interpreted. Let&apos;s
                        connect it to an everyday example:
                      </p>
                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        <span className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-2 py-2 text-[9px] text-white/45">
                          <Lightbulb className="mr-1 inline h-3 w-3 text-cyan-300" />
                          Evidence
                        </span>
                        <span className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-2 py-2 text-[9px] text-white/45">
                          <MessageCircle className="mr-1 inline h-3 w-3 text-purple-300" />
                          Follow-up
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/[0.07] p-2.5 sm:p-3">
                  <div className="mb-2 hidden gap-1.5 sm:flex">
                    {promptItems.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2 py-1 text-[9px] text-white/38"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                  <div className="flex h-11 items-center rounded-xl border border-white/[0.09] bg-white/[0.035] px-3">
                    <span className="text-[10px] text-white/28">
                      Ask about this topic...
                    </span>
                    <span className="ml-auto flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-purple-500 text-black">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-xl border border-white/10 bg-[#111111]/95 px-3 py-2.5 shadow-xl backdrop-blur-md sm:flex"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-400/10">
              <Lightbulb className="h-3.5 w-3.5 text-cyan-300" />
            </span>
            <div>
              <p className="text-[9px] uppercase tracking-wider text-white/28">
                Learning mode
              </p>
              <p className="text-[11px] font-medium text-white/75">
                Explain Simply
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
