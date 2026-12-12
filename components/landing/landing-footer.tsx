import Link from "next/link";
import { Sparkles } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="border-t border-white/[0.07] px-5 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-start">
          <div>
            <Link
              href="/"
              aria-label="VeloLearn home"
              className="inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/15 bg-cyan-400/[0.07]">
                <Sparkles className="h-4 w-4 text-cyan-300" />
              </span>
              <span className="text-base font-bold text-white">
                VeloLearn<span className="text-cyan-400">AI</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/38">
              A universal AI learning companion for asking, understanding,
              studying, and growing.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-x-10 gap-y-3 text-sm sm:grid-cols-3"
          >
            <Link
              href="#experience"
              className="text-white/45 hover:text-white"
            >
              Experience
            </Link>
            <Link
              href="#how-it-works"
              className="text-white/45 hover:text-white"
            >
              How it works
            </Link>
            <Link href="#product" className="text-white/45 hover:text-white">
              Product
            </Link>
            <Link href="/login" className="text-white/45 hover:text-white">
              Log in
            </Link>
            <Link href="/signup" className="text-white/45 hover:text-white">
              Create account
            </Link>
            <Link href="/dashboard" className="text-white/45 hover:text-white">
              Dashboard
            </Link>
          </nav>
        </div>

        <div className="mt-10 border-t border-white/[0.06] pt-6 text-xs text-white/28">
          © {new Date().getFullYear()} VeloLearn AI
        </div>
      </div>
    </footer>
  );
}
