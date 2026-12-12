"use client";

import { motion } from "framer-motion";
import { MessageCircle, Sparkles } from "lucide-react";

export function NotePreview() {
  return (
    <section className="px-6 py-24">
      <div className="mx-auto max-w-5xl">
        <p className="mb-4 text-center text-xs font-medium uppercase tracking-wide text-white/35">
          Example note, for illustration
        </p>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative"
        >
          {/* Note Mockup */}
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-1 shadow-2xl shadow-black/50 backdrop-blur-xl">
            <div className="rounded-[20px] bg-[#0a0a0a] p-6 md:p-10">
              {/* Note Header */}
              <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-xl font-bold text-white">
                    Introduction to Molecular Biology
                  </h3>
                  <p className="text-sm text-white/40">
                    Lecture 3 - Cell Structure
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-medium text-cyan-400">
                    AI Generated
                  </span>
                  <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-400">
                    98% Accuracy
                  </span>
                </div>
              </div>

              {/* Key Concepts */}
              <div className="mb-8">
                <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white/60">
                  Key Concepts
                </h4>
                <div className="grid gap-3 md:grid-cols-3">
                  {[
                    { emoji: "🧬", text: "DNA Replication" },
                    { emoji: "🏗️", text: "Cell Architecture" },
                    { emoji: "💡", text: "ATP Synthesis" },
                  ].map((concept, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.2 + i * 0.1 }}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4"
                    >
                      <span className="text-2xl">{concept.emoji}</span>
                      <span className="font-medium text-white">
                        {concept.text}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Data Table */}
              <div className="mb-8 overflow-hidden rounded-2xl border border-white/10">
                <table className="w-full">
                  <thead className="bg-white/5">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-white/60">
                        Organelle
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-white/60">
                        Function
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-white/60">
                        Size
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {[
                      ["Mitochondria", "Energy production", "1-10 μm"],
                      ["Nucleus", "Genetic control", "5-10 μm"],
                      ["Ribosome", "Protein synthesis", "20-30 nm"],
                    ].map((row, i) => (
                      <tr key={i} className="transition-colors hover:bg-white/5">
                        <td className="px-4 py-3 font-medium text-white">
                          {row[0]}
                        </td>
                        <td className="px-4 py-3 text-white/60">{row[1]}</td>
                        <td className="px-4 py-3 text-white/40">{row[2]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Diagram Placeholder */}
              <div className="rounded-2xl border border-dashed border-white/20 bg-white/5 p-8 text-center">
                <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20">
                  <Sparkles className="h-8 w-8 text-purple-400" />
                </div>
                <p className="text-sm font-medium text-white/40">
                  AI-Generated Cell Diagram
                </p>
                <p className="mt-1 text-xs text-white/30">
                  Interactive visualization coming soon
                </p>
              </div>
            </div>
          </div>

          {/* Floating AI Chat Bubble */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="absolute right-2 top-1/2 -translate-y-1/2 md:right-[-60px]"
          >
            <div className="group cursor-pointer rounded-2xl border border-white/10 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 p-4 shadow-xl shadow-black/20 backdrop-blur-xl transition-all hover:scale-105 hover:border-cyan-500/30">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-purple-500">
                  <MessageCircle className="h-5 w-5 text-white" />
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-bold text-white">Chat with AI</p>
                  <p className="text-xs text-white/50">Ask anything</p>
                </div>
              </div>
              {/* Pulse ring */}
              <div className="absolute -inset-1 -z-10 animate-pulse rounded-2xl bg-gradient-to-r from-cyan-500/20 to-purple-500/20 opacity-0 blur-sm group-hover:opacity-100" />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
