import { CheckCircle2, CircleAlert, LoaderCircle } from "lucide-react";

export type AuthStatusState = "idle" | "loading" | "error" | "prototype";

export function AuthStatus({
  state,
  message,
}: {
  state: AuthStatusState;
  message?: string;
}) {
  if (state === "idle") return null;

  if (state === "loading") {
    return (
      <div role="status" aria-live="polite" className="mt-4 flex items-center gap-3 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.05] p-3">
        <LoaderCircle className="h-4 w-4 animate-spin text-cyan-200" />
        <p className="text-xs text-white/55">Preparing the prototype action...</p>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div role="alert" className="mt-4 flex gap-3 rounded-2xl border border-rose-400/20 bg-rose-400/[0.06] p-3">
        <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
        <p className="text-xs leading-5 text-white/55">{message || "Unable to continue. Please try again."}</p>
      </div>
    );
  }

  return (
    <div role="status" aria-live="polite" className="mt-4 flex gap-3 rounded-2xl border border-amber-300/15 bg-amber-300/[0.05] p-3">
      {message ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
      ) : (
        <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
      )}
      <p className="text-xs leading-5 text-white/55">
        {message ||
          "Authentication setup is required. This action is only a prototype; no account or session was created."}
      </p>
    </div>
  );
}
