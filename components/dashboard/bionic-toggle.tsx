"use client";

import { motion } from "framer-motion";
import { Eye } from "lucide-react";

interface BionicToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

export function BionicToggle({ enabled, onToggle }: BionicToggleProps) {
  return (
    <motion.button
      onClick={onToggle}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      aria-pressed={enabled}
      aria-label="Bionic Reading"
      className={`group relative flex items-center gap-2 rounded-xl border px-3 py-2 sm:px-4 text-sm font-medium transition-all duration-300 ${
        enabled
          ? "border-cyan-500/50 bg-cyan-500/10 text-cyan-400"
          : "border-white/10 bg-white/5 text-white/60 hover:border-white/20 hover:text-white"
      }`}
    >
      <Eye className="h-4 w-4" />
      <span className="hidden sm:inline">
        {enabled ? (
          <span>
            <strong>Bio</strong>nic <strong>Rea</strong>ding
          </span>
        ) : (
          "Bionic Reading"
        )}
      </span>

      {/* Toggle indicator */}
      <div
        className={`sm:ml-2 h-5 w-9 rounded-full p-0.5 transition-colors ${
          enabled ? "bg-cyan-500" : "bg-white/20"
        }`}
      >
        <motion.div
          animate={{ x: enabled ? 16 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="h-4 w-4 rounded-full bg-white shadow-lg"
        />
      </div>

      {/* Glow effect when enabled */}
      {enabled && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 -z-10 rounded-xl bg-cyan-500/20 blur-xl"
        />
      )}
    </motion.button>
  );
}

// Utility function to apply bionic reading to text
export function applyBionicReading(text: string): React.ReactNode {
  const words = text.split(" ");
  return words.map((word, index) => {
    if (word.length <= 1) return word + " ";
    const boldLength = Math.min(3, Math.ceil(word.length / 2));
    const boldPart = word.slice(0, boldLength);
    const normalPart = word.slice(boldLength);
    return (
      <span key={index}>
        <strong className="font-bold">{boldPart}</strong>
        {normalPart}{" "}
      </span>
    );
  });
}
