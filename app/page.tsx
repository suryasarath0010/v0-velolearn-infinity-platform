import { ObsidianBackground } from "@/components/obsidian-background";
import { HeroSection } from "@/components/hero-section";
import { BentoGrid } from "@/components/bento-grid";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-hidden film-grain">
      {/* Obsidian Visual Engine Background */}
      <ObsidianBackground />

      {/* Hero Section with Turbo Input */}
      <HeroSection />

      {/* Bento Grid Features */}
      <BentoGrid />

      {/* Footer */}
      <footer className="relative py-12 text-center">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-col items-center gap-6 border-t border-white/10 pt-8">
            <div className="flex items-center gap-2">
              <div className="relative h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-600 p-[1px]">
                <div className="flex h-full w-full items-center justify-center rounded-lg bg-black">
                  <span className="text-sm font-black text-transparent bg-gradient-to-br from-cyan-400 to-purple-600 bg-clip-text">
                    V
                  </span>
                </div>
              </div>
              <span className="text-lg font-semibold tracking-tight text-white">
                VeloLearn<span className="text-cyan-400">AI</span>
              </span>
            </div>
            <p className="text-sm text-white/40">
              © 2026 VeloLearn AI. Cognitive Engineering for the next generation.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
