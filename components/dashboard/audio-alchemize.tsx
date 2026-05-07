"use client";

import { useState, useEffect, memo, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Headphones,
  ChevronUp,
  Sparkles,
} from "lucide-react";

interface AudioTrack {
  id: string;
  title: string;
  source: string;
  duration: string;
  thumbnail: string;
}

const mockTracks: AudioTrack[] = [
  {
    id: "1",
    title: "Quantum Mechanics: Wave-Particle Duality Deep Dive",
    source: "Generated from Lecture 12",
    duration: "12:45",
    thumbnail: "QM",
  },
  {
    id: "2",
    title: "Neural Networks Explained: Backpropagation Made Simple",
    source: "Generated from Deep Learning Notes",
    duration: "18:30",
    thumbnail: "NN",
  },
];

export const AudioAlchemize = memo(function AudioAlchemize() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentTrack] = useState(mockTracks[0]);
  const [progress, setProgress] = useState(35);

  // Simulate progress when playing
  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setProgress((prev) => (prev >= 100 ? 0 : prev + 0.5));
      }, 500);
      return () => clearInterval(interval);
    }
  }, [isPlaying]);

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/10 bg-[#0a0a0a]/95 backdrop-blur-xl md:left-68"
    >
      {/* Expanded view */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-white/10"
          >
            <div className="p-4">
              <div className="mb-3 flex items-center gap-2">
                <Headphones className="h-4 w-4 text-cyan-400" />
                <span className="text-sm font-medium text-white">
                  AI Podcast Queue
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {mockTracks.map((track, index) => (
                  <div
                    key={track.id}
                    className={`flex items-center gap-3 rounded-lg p-2 transition-colors ${
                      track.id === currentTrack.id
                        ? "bg-cyan-500/10"
                        : "hover:bg-white/5"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-lg text-xs font-bold ${
                        track.id === currentTrack.id
                          ? "bg-gradient-to-br from-cyan-500 to-purple-600 text-white"
                          : "bg-white/10 text-white/60"
                      }`}
                    >
                      {track.thumbnail}
                    </div>
                    <div className="flex-1">
                      <p
                        className={`text-sm ${
                          track.id === currentTrack.id
                            ? "text-white"
                            : "text-white/60"
                        }`}
                      >
                        {track.title}
                      </p>
                      <p className="text-xs text-white/30">{track.source}</p>
                    </div>
                    <span className="text-xs text-white/40">
                      {track.duration}
                    </span>
                    {track.id === currentTrack.id && (
                      <div className="flex gap-0.5">
                        {[...Array(4)].map((_, i) => (
                          <motion.div
                            key={i}
                            animate={{
                              height: isPlaying ? [8, 16, 8] : 8,
                            }}
                            transition={{
                              repeat: Infinity,
                              duration: 0.5,
                              delay: i * 0.1,
                            }}
                            className="w-1 rounded-full bg-cyan-400"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main player bar */}
      <div className="flex items-center gap-4 p-4">
        {/* Track info */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 text-sm font-bold text-white">
              {currentTrack.thumbnail}
            </div>
            {isPlaying && (
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute -inset-1 -z-10 rounded-lg bg-cyan-500/30 blur-md"
              />
            )}
          </div>
          <div className="hidden sm:block">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3 w-3 text-cyan-400" />
              <span className="text-xs text-cyan-400">AI Generated</span>
            </div>
            <p className="max-w-[200px] truncate text-sm font-medium text-white">
              {currentTrack.title}
            </p>
            <p className="text-xs text-white/40">{currentTrack.source}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-1 flex-col items-center gap-2">
          <div className="flex items-center gap-4">
            <button className="text-white/40 transition-colors hover:text-white">
              <SkipBack className="h-5 w-5" />
            </button>
            <motion.button
              onClick={() => setIsPlaying(!isPlaying)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black"
            >
              {isPlaying ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5 pl-0.5" />
              )}
            </motion.button>
            <button className="text-white/40 transition-colors hover:text-white">
              <SkipForward className="h-5 w-5" />
            </button>
          </div>

          {/* Progress bar */}
          <div className="hidden w-full max-w-md items-center gap-2 sm:flex">
            <span className="text-xs text-white/40">
              {Math.floor(progress * 0.128)}:
              {String(Math.floor((progress * 7.65) % 60)).padStart(2, "0")}
            </span>
            <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/10">
              <motion.div
                animate={{ width: `${progress}%` }}
                className="h-full bg-gradient-to-r from-cyan-500 to-purple-600"
              />
            </div>
            <span className="text-xs text-white/40">{currentTrack.duration}</span>
          </div>
        </div>

        {/* Volume and expand */}
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 sm:flex">
            <Volume2 className="h-4 w-4 text-white/40" />
            <div className="h-1 w-20 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-3/4 bg-white/40" />
            </div>
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="rounded-lg p-2 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ChevronUp
              className={`h-5 w-5 transition-transform ${
                isExpanded ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      </div>
    </motion.div>
  );
});
