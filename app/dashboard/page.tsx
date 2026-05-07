"use client";

import { useState, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar, NavView } from "@/components/dashboard/sidebar";
import { Header } from "@/components/dashboard/header";
import { TurboEngineCards } from "@/components/dashboard/turbo-engine-cards";
import { NeuralDecayCards } from "@/components/dashboard/neural-decay-card";
import { SocraticGhost } from "@/components/dashboard/socratic-ghost";
import { AudioAlchemize } from "@/components/dashboard/audio-alchemize";
import { MouseGlow } from "@/components/dashboard/mouse-glow";
import { applyBionicReading } from "@/components/dashboard/bionic-toggle";
import { BarChart3, Brain, Zap, Target, FolderOpen, FileText, Video, Mic } from "lucide-react";

// Lazy load heavy components
const TheLounge = lazy(() => import("@/components/dashboard/the-lounge").then(m => ({ default: m.TheLounge })));
const TheBazaar = lazy(() => import("@/components/dashboard/the-bazaar").then(m => ({ default: m.TheBazaar })));

const LoadingSpinner = () => (
  <div className="flex items-center justify-center p-8">
    <div className="text-white/40">Loading...</div>
  </div>
);

export default function Dashboard() {
  const [focusMode, setFocusMode] = useState(false);
  const [bionicEnabled, setBionicEnabled] = useState(false);
  const [socraticOpen, setSocraticOpen] = useState(false);
  const [activeView, setActiveView] = useState<NavView>("dashboard");

  const stats = [
    { label: "Knowledge Nodes", value: "2,847", icon: Brain, change: "+124" },
    { label: "Memory Retention", value: "78%", icon: BarChart3, change: "+5%" },
    { label: "Active Streaks", value: "12 days", icon: Zap, change: "+1" },
    { label: "Learning Goals", value: "8/10", icon: Target, change: "+2" },
  ];

  const vaultFiles = [
    { name: "Organic Chemistry Notes", type: "pdf", size: "2.4 MB", date: "2 hours ago" },
    { name: "Linear Algebra Lecture", type: "video", size: "156 MB", date: "Yesterday" },
    { name: "CS50 Week 4 Summary", type: "doc", size: "847 KB", date: "3 days ago" },
    { name: "Biology Podcast", type: "audio", size: "34 MB", date: "1 week ago" },
  ];

  const getFileIcon = (type: string) => {
    switch (type) {
      case "pdf": return FileText;
      case "video": return Video;
      case "audio": return Mic;
      default: return FileText;
    }
  };

  return (
    <div className="relative min-h-screen bg-[#000000]">
      {/* Background effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[#000000]" />
        <div
          className="gradient-blob absolute -left-1/4 -top-1/4 h-[600px] w-[600px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(0, 255, 255, 0.1) 0%, transparent 70%)",
          }}
        />
        <div
          className="gradient-blob absolute -bottom-1/4 -right-1/4 h-[600px] w-[600px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(138, 43, 226, 0.1) 0%, transparent 70%)",
            animationDelay: "4s",
          }}
        />
      </div>

      {/* Mouse tracking glow */}
      <MouseGlow />

      {/* Sidebar */}
      <Sidebar
        focusMode={focusMode}
        onToggleFocusMode={() => setFocusMode(true)}
        activeView={activeView}
        onViewChange={setActiveView}
      />

      {/* Main content */}
      <motion.main
        animate={{
          marginLeft: focusMode ? 0 : 288,
        }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="min-h-screen pb-24"
      >
        {/* Header */}
        <Header
          bionicEnabled={bionicEnabled}
          onBionicToggle={() => setBionicEnabled(!bionicEnabled)}
          focusMode={focusMode}
          onExitFocusMode={() => setFocusMode(false)}
        />

        {/* Dynamic Content based on Active View */}
        <AnimatePresence mode="wait">
          {activeView === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-6"
            >
              {/* Stats cards */}
              <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm transition-all hover:border-white/20 hover:bg-white/10"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-white/40">
                          {bionicEnabled
                            ? applyBionicReading(stat.label)
                            : stat.label}
                        </p>
                        <p className="mt-1 text-3xl font-bold text-white">
                          {stat.value}
                        </p>
                      </div>
                      <div className="rounded-xl bg-gradient-to-br from-cyan-500/10 to-purple-500/10 p-3">
                        <stat.icon className="h-5 w-5 text-cyan-400" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-1 text-sm text-emerald-400">
                      <span>{stat.change}</span>
                      <span className="text-white/30">this week</span>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Turbo Engine Cards */}
              <section className="mb-8">
                <div className="mb-4">
                  <h2 className="text-xl font-bold text-white">
                    {bionicEnabled
                      ? applyBionicReading("Turbo Engine Ingestion")
                      : "Turbo Engine Ingestion"}
                  </h2>
                  <p className="text-sm text-white/40">
                    {bionicEnabled
                      ? applyBionicReading(
                          "Transform any content into structured knowledge."
                        )
                      : "Transform any content into structured knowledge."}
                  </p>
                </div>
                <TurboEngineCards />
              </section>

              {/* Neural Decay Visualizer */}
              <section>
                <NeuralDecayCards />
              </section>
            </motion.div>
          )}

          {activeView === "vault" && (
            <motion.div
              key="vault"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-6"
            >
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-white">The Vault</h1>
                <p className="text-white/40">Your knowledge backup</p>
              </div>

              <div className="grid gap-4">
                {vaultFiles.map((file, index) => {
                  const FileIcon = getFileIcon(file.type);
                  return (
                    <motion.div
                      key={file.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="group flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-4 transition-all hover:border-white/20 hover:bg-white/10"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500/20 to-purple-500/20">
                        <FileIcon className="h-6 w-6 text-cyan-400" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-white">{file.name}</p>
                        <p className="text-sm text-white/40">{file.size}</p>
                      </div>
                      <p className="text-sm text-white/30">{file.date}</p>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeView === "ghost" && (
            <motion.div
              key="ghost"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex h-[calc(100vh-80px)] items-center justify-center p-6"
            >
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500/20 to-purple-500/20">
                  <Brain className="h-10 w-10 text-cyan-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">Socratic Ghost</h2>
                <p className="mt-2 text-white/40">Your AI tutor that guides through questions</p>
                <button
                  onClick={() => setSocraticOpen(true)}
                  className="mt-6 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 px-8 py-3 font-medium text-white transition-all hover:from-cyan-400 hover:to-purple-500"
                >
                  Start Session
                </button>
              </div>
            </motion.div>
          )}

          {activeView === "lounge" && (
            <motion.div
              key="lounge"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="h-[calc(100vh-80px)]"
            >
              <Suspense fallback={<LoadingSpinner />}>
                <TheLounge />
              </Suspense>
            </motion.div>
          )}

          {activeView === "bazaar" && (
            <motion.div
              key="bazaar"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="h-[calc(100vh-80px)]"
            >
              <Suspense fallback={<LoadingSpinner />}>
                <TheBazaar />
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.main>

      {/* Socratic Ghost Overlay */}
      <SocraticGhost
        isOpen={socraticOpen}
        onToggle={() => setSocraticOpen(!socraticOpen)}
      />

      {/* Audio Alchemize Footer */}
      <AudioAlchemize />
    </div>
  );
}
