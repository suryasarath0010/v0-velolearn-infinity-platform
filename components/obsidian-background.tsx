"use client";

export function ObsidianBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* True pitch-black background */}
      <div className="absolute inset-0 bg-[#000000]" />

      {/* Electric Cyan gradient - top left */}
      <div
        className="gradient-blob absolute -top-1/4 -left-1/4 h-[800px] w-[800px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(0, 255, 255, 0.15) 0%, transparent 70%)",
        }}
      />

      {/* Deep Royal Purple gradient - bottom right */}
      <div
        className="gradient-blob absolute -right-1/4 -bottom-1/4 h-[800px] w-[800px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(138, 43, 226, 0.15) 0%, transparent 70%)",
          animationDelay: "4s",
        }}
      />

      {/* Topographic vector grid */}
      <svg
        className="topo-grid absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="topo-pattern"
            x="0"
            y="0"
            width="100"
            height="100"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 0 50 Q 25 30 50 50 T 100 50"
              fill="none"
              stroke="rgba(255,255,255,0.03)"
              strokeWidth="0.5"
            />
            <path
              d="M 0 70 Q 25 50 50 70 T 100 70"
              fill="none"
              stroke="rgba(255,255,255,0.02)"
              strokeWidth="0.5"
            />
            <path
              d="M 0 30 Q 25 10 50 30 T 100 30"
              fill="none"
              stroke="rgba(255,255,255,0.02)"
              strokeWidth="0.5"
            />
            <circle
              cx="50"
              cy="50"
              r="20"
              fill="none"
              stroke="rgba(255,255,255,0.02)"
              strokeWidth="0.5"
            />
            <circle
              cx="50"
              cy="50"
              r="35"
              fill="none"
              stroke="rgba(255,255,255,0.015)"
              strokeWidth="0.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#topo-pattern)" />
      </svg>
    </div>
  );
}
