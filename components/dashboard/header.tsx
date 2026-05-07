"use client";

import { motion } from "framer-motion";
import { Search, Bell, ChevronRight } from "lucide-react";
import { BionicToggle } from "./bionic-toggle";
import { Logo } from "@/components/logo";

interface HeaderProps {
  bionicEnabled: boolean;
  onBionicToggle: () => void;
  focusMode: boolean;
  onExitFocusMode: () => void;
}

export function Header({
  bionicEnabled,
  onBionicToggle,
  focusMode,
  onExitFocusMode,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#000000]/80 backdrop-blur-xl">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left section with logo */}
        <div className="flex items-center gap-6">
          <Logo />
          <div>
            {focusMode && (
              <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={onExitFocusMode}
                className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
                <span>Exit Focus</span>
              </motion.button>
            )}
            <h1 className="text-xl font-bold text-white">Command Center</h1>
            <p className="text-sm text-white/40">
              Your cognitive operating system awaits.
            </p>
          </div>
        </div>

        {/* Center - Search */}
        <div className="hidden max-w-md flex-1 px-8 md:block">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              placeholder="Search your knowledge vault..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-11 pr-4 text-sm text-white placeholder-white/30 outline-none transition-all focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-4">
          <BionicToggle enabled={bionicEnabled} onToggle={onBionicToggle} />

          <button className="relative rounded-lg p-2 text-white/40 transition-colors hover:bg-white/10 hover:text-white">
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-cyan-400" />
          </button>

          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 p-[2px]">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-[#0a0a0a] text-sm font-bold text-white">
              JD
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
