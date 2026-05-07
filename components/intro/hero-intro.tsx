"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Video, Youtube, Mic } from "lucide-react";
import Link from "next/link";

const sources = [
  { id: "pdf", icon: FileText, label: "PDF" },
  { id: "video", icon: Video, label: "Video" },
  { id: "youtube", icon: Youtube, label: "YouTube" },
  { id: "mic", icon: Mic, label: "Audio" },
];

export function HeroIntro() {
  const [activeSource, setActiveSource] = useState("pdf");

  return (
    <section className="relative flex min-h-[90vh] flex-col items-center justify-center px-6 py-20">
      {/* Main Heading */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center"
      >
        <h1 className="mx-auto max-w-4xl text-balance text-5xl font-black tracking-tight text-white md:text-7xl lg:text-8xl">
          Never write notes{" "}
          <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
            alone again.
          </span>
        </h1>
      </motion.div>

      {/* Sub-heading */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="mx-auto mt-6 max-w-2xl text-pretty text-center text-lg text-white/60 md:text-xl"
      >
        VeloLearn turns lecture recordings, PDFs, and YouTube videos into
        best-in-class notes, flashcards, and quizzes in seconds.
      </motion.p>

      {/* Source Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mt-12 w-full max-w-md"
      >
        <div className="rounded-3xl border border-white/10 bg-white/5 p-2 backdrop-blur-xl">
          <div className="flex items-center gap-1">
            {sources.map((source) => (
              <button
                key={source.id}
                onClick={() => setActiveSource(source.id)}
                className={`relative flex flex-1 flex-col items-center gap-2 rounded-2xl px-4 py-4 transition-all ${
                  activeSource === source.id
                    ? "bg-white/10 text-white"
                    : "text-white/40 hover:text-white/60"
                }`}
              >
                {activeSource === source.id && (
                  <motion.div
                    layoutId="activeSource"
                    className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20"
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                  />
                )}
                <source.icon className="relative z-10 h-6 w-6" />
                <span className="relative z-10 text-xs font-medium">
                  {source.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* CTA Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="mt-8"
      >
        <Link href="/dashboard">
          <button className="group relative overflow-hidden rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 px-10 py-4 text-lg font-bold text-white shadow-lg shadow-cyan-500/25 transition-all hover:shadow-xl hover:shadow-cyan-500/30">
            <span className="relative z-10">Sign Up - It&apos;s Free</span>
            {/* Hover pulse effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-500"
              initial={{ scale: 0, opacity: 0 }}
              whileHover={{ scale: 1.5, opacity: 0.3 }}
              transition={{ duration: 0.4 }}
            />
          </button>
        </Link>
      </motion.div>

      {/* Subtle down arrow */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{
          opacity: { delay: 1.2 },
          y: { repeat: Infinity, duration: 2, ease: "easeInOut" },
        }}
        className="absolute bottom-10 text-white/30"
      >
        <svg
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          />
        </svg>
      </motion.div>
    </section>
  );
}
