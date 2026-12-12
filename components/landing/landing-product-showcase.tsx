"use client";

import { motion } from "framer-motion";
import {
  Check,
  Copy,
  Lightbulb,
  MessageCircle,
  NotebookPen,
  RefreshCw,
  Sparkles,
  ThumbsUp,
} from "lucide-react";

export function LandingProductShowcase() {
  return (
    <section
      id="product"
      className="scroll-mt-24 px-5 py-24 sm:px-6 lg:px-8 lg:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid items-center gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300/75">
              Inside the workspace
            </p>
            <h2 className="text-balance text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Designed for the moment understanding begins.
            </h2>
            <p className="mt-6 max-w-lg text-base leading-7 text-white/48">
              A focused workspace keeps the subject, mode, conversation, and
              next study action visible—without the visual noise of a traditional
              learning dashboard.
            </p>
            <div className="mt-8 space-y-3">
              {[
                "Switch learning modes at any point",
                "Continue conversations from local history",
                "Preview notes and quiz actions",
                "Review and reuse important responses",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm text-white/65">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-cyan-400/15 bg-cyan-400/[0.07]">
                    <Check className="h-3 w-3 text-cyan-300" />
                  </span>
                  {item}
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="absolute -inset-6 -z-10 rounded-[36px] bg-gradient-to-br from-cyan-500/[0.05] to-purple-500/[0.07] blur-2xl" />
            <div className="overflow-hidden rounded-[24px] border border-white/[0.10] bg-[#080808] shadow-[0_30px_80px_rgba(0,0,0,0.48)]">
              <div className="flex h-14 items-center justify-between border-b border-white/[0.08] px-4 sm:px-5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/[0.07]">
                    <Sparkles className="h-4 w-4 text-cyan-300" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      Systems thinking
                    </p>
                    <p className="text-[10px] text-white/32">
                      Socratic Ghost
                    </p>
                  </div>
                </div>
                <span className="ml-3 rounded-full border border-amber-400/15 bg-amber-400/[0.06] px-2 py-1 text-[9px] uppercase tracking-wider text-amber-200/70">
                  Prototype UI
                </span>
              </div>

              <div className="grid min-h-[500px] grid-cols-1 sm:grid-cols-[190px_1fr]">
                <aside className="hidden border-r border-white/[0.07] p-3 sm:block">
                  <div className="mb-3 flex items-center justify-between px-2">
                    <span className="text-[9px] font-medium uppercase tracking-wider text-white/28">
                      Conversations
                    </span>
                    <span className="text-lg leading-none text-white/35">+</span>
                  </div>
                  {[
                    ["Systems thinking", true],
                    ["Data interpretation", false],
                    ["Learning foundations", false],
                  ].map(([title, active]) => (
                    <div
                      key={String(title)}
                      className={`mb-1.5 rounded-xl px-3 py-3 ${
                        active
                          ? "bg-gradient-to-r from-cyan-400/10 to-purple-400/[0.06]"
                          : ""
                      }`}
                    >
                      <p
                        className={`truncate text-[10px] ${
                          active ? "text-white/75" : "text-white/35"
                        }`}
                      >
                        {title as string}
                      </p>
                      <p className="mt-1.5 h-1 w-14 rounded-full bg-white/[0.07]" />
                    </div>
                  ))}
                </aside>

                <div className="flex min-w-0 flex-col">
                  <div className="border-b border-white/[0.07] px-3 py-3 sm:px-5">
                    <div className="flex gap-1.5 overflow-x-auto">
                      {["General", "Study", "Socratic", "Simple"].map(
                        (mode, index) => (
                          <span
                            key={mode}
                            className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-[9px] ${
                              index === 2
                                ? "border-cyan-400/20 bg-cyan-400/[0.08] text-cyan-200"
                                : "border-white/[0.07] bg-white/[0.022] text-white/38"
                            }`}
                          >
                            {mode}
                          </span>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="flex-1 px-4 py-6 sm:px-6">
                    <div className="ml-auto max-w-[78%] rounded-2xl rounded-tr-md bg-cyan-400 px-4 py-3 text-xs leading-5 text-black">
                      How should I approach a system I don&apos;t understand?
                    </div>

                    <div className="mt-5 flex max-w-[92%] gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-purple-400/15 bg-purple-400/[0.07]">
                        <Sparkles className="h-4 w-4 text-purple-300" />
                      </span>
                      <div>
                        <span className="mb-2 inline-flex rounded-full border border-amber-400/15 bg-amber-400/[0.05] px-2 py-1 text-[8px] uppercase tracking-wider text-amber-200/65">
                          Prototype response
                        </span>
                        <div className="rounded-2xl rounded-tl-md border border-white/[0.08] bg-white/[0.035] px-4 py-3.5 text-xs leading-6 text-white/70">
                          Start by identifying what changes, what remains
                          stable, and what connects those parts. What would you
                          examine first?
                        </div>

                        <div className="mt-2 flex items-center gap-1 text-white/25">
                          {[Copy, RefreshCw, ThumbsUp].map((Icon, index) => (
                            <span
                              key={index}
                              className="flex h-7 w-7 items-center justify-center rounded-md"
                            >
                              <Icon className="h-3 w-3" />
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] p-2.5">
                        <NotebookPen className="h-4 w-4 text-cyan-300" />
                        <span className="text-[9px] text-white/45">
                          Generate notes
                        </span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] p-2.5">
                        <Lightbulb className="h-4 w-4 text-purple-300" />
                        <span className="text-[9px] text-white/45">
                          Generate quiz
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-white/[0.07] p-3">
                    <div className="flex h-12 items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.035] px-3">
                      <MessageCircle className="h-4 w-4 text-white/20" />
                      <span className="text-[10px] text-white/25">
                        Ask a follow-up...
                      </span>
                      <span className="ml-auto h-7 w-7 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-500" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
