"use client";

import { motion } from "framer-motion";
import { RefreshCw, FileText, Clock } from "lucide-react";
import { useState, memo, useMemo } from "react";

interface NoteData {
  id: string;
  title: string;
  lastReviewed: string;
  retention: number;
  decayRate: number;
}

const mockNotes: NoteData[] = [
  {
    id: "1",
    title: "Quantum Mechanics Lecture 12",
    lastReviewed: "2 days ago",
    retention: 72,
    decayRate: 0.3,
  },
  {
    id: "2",
    title: "Neural Networks Deep Dive",
    lastReviewed: "5 days ago",
    retention: 45,
    decayRate: 0.5,
  },
  {
    id: "3",
    title: "Organic Chemistry - Benzene Rings",
    lastReviewed: "1 day ago",
    retention: 89,
    decayRate: 0.15,
  },
  {
    id: "4",
    title: "Statistical Analysis Methods",
    lastReviewed: "7 days ago",
    retention: 28,
    decayRate: 0.7,
  },
];

const ForgettingCurveGraph = memo(({ retention, decayRate }: { retention: number; decayRate: number }) => {
  // Generate points for the forgetting curve R = e^(-t/S)
  const pathData = useMemo(() => {
    const points: string[] = [];
    const width = 120;
    const height = 40;
  
  for (let i = 0; i <= 20; i++) {
    const t = i / 2; // Time in arbitrary units
    const r = Math.exp(-t * decayRate) * 100;
    const x = (i / 20) * width;
    const y = height - (r / 100) * height;
    points.push(`${x},${y}`);
  }
    const currentX = (retention / 100) * width;
    const currentY = height - (retention / 100) * height;
    return { points, currentX, currentY };
  }, [retention, decayRate]);

  return (
    <svg width={120} height={40} className="overflow-visible">
      {/* Grid lines */}
      <line x1="0" y1={40} x2={120} y2={40} stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
      <line x1="0" y1={20} x2={120} y2={20} stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" strokeDasharray="2,2" />
      
      {/* Curve */}
      <motion.polyline
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1, delay: 0.2 }}
        points={pathData.points.join(" ")}
        fill="none"
        stroke="url(#curveGradient)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      
      {/* Current position indicator */}
      <motion.circle
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.8, type: "spring" }}
        cx={pathData.currentX}
        cy={pathData.currentY}
        r="4"
        fill="#00FFFF"
        className="drop-shadow-[0_0_6px_rgba(0,255,255,0.8)]"
      />
      
      {/* Gradient definition */}
      <defs>
        <linearGradient id="curveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00FFFF" />
          <stop offset="100%" stopColor="#8A2BE2" />
        </linearGradient>
      </defs>
    </svg>
  );
});

ForgettingCurveGraph.displayName = "ForgettingCurveGraph";

export function NeuralDecayCards() {
  const [refreshingId, setRefreshingId] = useState<string | null>(null);

  const handleRefresh = (id: string) => {
    setRefreshingId(id);
    setTimeout(() => setRefreshingId(null), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Recent Notes</h2>
          <p className="text-sm text-white/40">
            Memory retention based on{" "}
            <span className="font-mono text-cyan-400">R = e^(-t/S)</span>
          </p>
        </div>
      </div>

      <div className="grid gap-3">
        {mockNotes.map((note, index) => (
          <motion.div
            key={note.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm transition-all hover:border-white/20 hover:bg-white/10"
          >
            <div className="flex items-start justify-between gap-4">
              {/* Note info */}
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-white/10 p-2">
                  <FileText className="h-4 w-4 text-white/60" />
                </div>
                <div>
                  <h3 className="font-medium text-white">{note.title}</h3>
                  <div className="mt-1 flex items-center gap-2 text-xs text-white/40">
                    <Clock className="h-3 w-3" />
                    <span>Reviewed {note.lastReviewed}</span>
                  </div>
                </div>
              </div>

              {/* Retention and graph */}
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="flex items-baseline gap-1">
                    <span
                      className={`text-2xl font-bold ${
                        note.retention >= 70
                          ? "text-emerald-400"
                          : note.retention >= 40
                          ? "text-amber-400"
                          : "text-red-400"
                      }`}
                    >
                      {note.retention}%
                    </span>
                    <span className="text-xs text-white/40">retention</span>
                  </div>
                  <ForgettingCurveGraph
                    retention={note.retention}
                    decayRate={note.decayRate}
                  />
                </div>

                {/* Refresh Memory Button */}
                <motion.button
                  onClick={() => handleRefresh(note.id)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`rounded-lg px-3 py-2 text-xs font-medium transition-all ${
                    refreshingId === note.id
                      ? "bg-cyan-500/20 text-cyan-400"
                      : "bg-white/10 text-white/60 hover:bg-cyan-500/20 hover:text-cyan-400"
                  }`}
                >
                  <RefreshCw
                    className={`h-4 w-4 ${
                      refreshingId === note.id ? "animate-spin" : ""
                    }`}
                  />
                </motion.button>
              </div>
            </div>

            {/* Retention bar */}
            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${note.retention}%` }}
                transition={{ delay: 0.3 + index * 0.1, duration: 0.8 }}
                className={`h-full rounded-full ${
                  note.retention >= 70
                    ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                    : note.retention >= 40
                    ? "bg-gradient-to-r from-amber-500 to-amber-400"
                    : "bg-gradient-to-r from-red-500 to-red-400"
                }`}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
