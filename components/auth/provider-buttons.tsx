"use client";

import { Github } from "lucide-react";
import { useState } from "react";
import { AuthStatus } from "@/components/auth/auth-status";

const providers = [
  { id: "google", label: "Google", mark: "G" },
  { id: "apple", label: "Apple", mark: "●" },
  { id: "github", label: "GitHub", mark: null },
] as const;

export function ProviderButtons() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div>
      <div className="grid grid-cols-3 gap-2" aria-label="Authentication providers">
        {providers.map((provider) => (
          <button
            key={provider.id}
            type="button"
            onClick={() => setSelected(provider.label)}
            aria-label={`Continue with ${provider.label} (prototype only)`}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.035] text-xs font-semibold text-white/75 transition-colors hover:border-white/[0.18] hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            {provider.mark === null ? (
              <Github className="h-4 w-4" />
            ) : (
              <span
                aria-hidden="true"
                className={provider.id === "apple" ? "text-base leading-none" : "text-sm"}
              >
                {provider.mark}
              </span>
            )}
            <span className="hidden sm:inline">{provider.label}</span>
          </button>
        ))}
      </div>
      {selected && (
        <AuthStatus
          state="prototype"
          message={`${selected} authentication is not connected. No account or session was created.`}
        />
      )}
    </div>
  );
}
