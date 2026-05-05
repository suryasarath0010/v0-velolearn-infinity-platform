"use client";

import { motion } from "framer-motion";
import { Upload, Sparkles } from "lucide-react";

export function TurboInput() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.4 }}
      className="relative w-full max-w-3xl mx-auto"
    >
      {/* Shimmer border wrapper */}
      <div className="absolute -inset-[1px] rounded-2xl shimmer-border" />

      {/* Glassmorphism input container */}
      <div className="relative flex items-center gap-3 rounded-2xl bg-white/5 backdrop-blur-3xl border border-white/10 p-2 md:p-3">
        {/* Upload button with pulsing glow */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="pulse-glow flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500/20 to-cyan-500/10 border border-cyan-500/30 px-4 py-3 text-cyan-400 transition-colors hover:bg-cyan-500/20"
        >
          <Upload className="h-5 w-5" />
          <span className="hidden sm:inline font-medium">Upload Lecture</span>
        </motion.button>

        {/* Input field */}
        <input
          type="text"
          placeholder="Paste a lecture URL or drop a file..."
          className="flex-1 bg-transparent text-white placeholder:text-white/40 focus:outline-none text-sm md:text-base"
        />

        {/* Start Processing button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 px-5 py-3 font-semibold text-black transition-all hover:opacity-90"
        >
          <Sparkles className="h-5 w-5" />
          <span className="hidden sm:inline">Start Processing</span>
        </motion.button>
      </div>
    </motion.div>
  );
}
