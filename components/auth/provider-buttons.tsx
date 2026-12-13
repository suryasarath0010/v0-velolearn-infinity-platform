"use client";

import { Github } from "lucide-react";
import type { AuthProvider } from "@/lib/auth/types";

const providerInfo: Record<AuthProvider, { label: string; mark: string | null }> = {
  google: { label: "Google", mark: "G" },
  apple: { label: "Apple", mark: "●" },
  github: { label: "GitHub", mark: null },
};

// Only providers that have been switched on for this deployment are passed in,
// so the page never offers a button that can't work.
export function ProviderButtons({
  providers,
  disabled,
  onSelect,
}: {
  providers: AuthProvider[];
  disabled?: boolean;
  onSelect: (provider: AuthProvider) => void;
}) {
  if (providers.length === 0) return null;
  return (
    <div
      className={`grid gap-2 ${providers.length === 1 ? "grid-cols-1" : providers.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}
      aria-label="Sign in with another account"
    >
      {providers.map((id) => {
        const { label, mark } = providerInfo[id];
        return (
          <button
            key={id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(id)}
            aria-label={`Continue with ${label}`}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.035] text-xs font-semibold text-white/75 transition-colors hover:border-white/[0.18] hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:opacity-50"
          >
            {mark === null ? (
              <Github className="h-4 w-4" />
            ) : (
              <span aria-hidden="true" className={id === "apple" ? "text-base leading-none" : "text-sm"}>
                {mark}
              </span>
            )}
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
