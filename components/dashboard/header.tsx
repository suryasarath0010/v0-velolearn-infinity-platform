"use client";

import { ChevronRight, Menu } from "lucide-react";
import { BionicToggle } from "./bionic-toggle";

interface HeaderProps {
  bionicEnabled: boolean;
  onBionicToggle: () => void;
  focusMode: boolean;
  onExitFocusMode: () => void;
  onOpenMenu: () => void;
  title: string;
  subtitle?: string;
}

export function Header({
  bionicEnabled,
  onBionicToggle,
  focusMode,
  onExitFocusMode,
  onOpenMenu,
  title,
  subtitle,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 h-[72px] border-b border-white/10 bg-black/80 backdrop-blur-xl">
      <div className="flex h-full items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/70 hover:text-white lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          {focusMode && (
            <button
              type="button"
              onClick={onExitFocusMode}
              className="hidden items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm text-white/60 hover:bg-white/10 hover:text-white lg:flex"
            >
              <ChevronRight className="h-4 w-4" />
              Exit focus
            </button>
          )}
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold text-white sm:text-xl">{title}</h1>
            {subtitle && (
              <p className="hidden truncate text-sm text-white/40 sm:block">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden rounded-full border border-amber-200/20 bg-amber-300/10 px-3 py-1 text-xs font-medium text-amber-100/85 sm:inline">
            Local prototype
          </span>
          <BionicToggle enabled={bionicEnabled} onToggle={onBionicToggle} />
        </div>
      </div>
    </header>
  );
}
