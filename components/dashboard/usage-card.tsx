"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Gauge, RefreshCw, Sparkles } from "lucide-react";

type UsageSummary = {
  planId: string;
  planLabel: string;
  monthlyLimitUnits: number;
  usedUnits: number;
  remainingUnits: number;
  monthStart: string;
  monthEnd: string;
  unitLabel: string;
  accountingNote: string;
};

function formatUnits(value: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value);
}

function formatMonth(start: string, end: string) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return "Current monthly period";
  }
  const month = new Intl.DateTimeFormat(undefined, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(startDate);
  return `${month} · renews ${new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(endDate)}`;
}

async function fetchUsageSummary(signal?: AbortSignal): Promise<UsageSummary> {
  const response = await fetch("/api/entitlements/usage", {
    method: "GET",
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal,
  });
  const body = (await response.json()) as Partial<UsageSummary> & { error?: string };
  if (!response.ok) {
    throw new Error(body.error || "We couldn't load your monthly usage.");
  }
  if (
    typeof body.planId !== "string" ||
    typeof body.planLabel !== "string" ||
    typeof body.monthlyLimitUnits !== "number" ||
    typeof body.usedUnits !== "number" ||
    typeof body.remainingUnits !== "number" ||
    typeof body.monthStart !== "string" ||
    typeof body.monthEnd !== "string" ||
    typeof body.unitLabel !== "string" ||
    typeof body.accountingNote !== "string"
  ) {
    throw new Error("The usage response was incomplete. Please try again.");
  }
  return body as UsageSummary;
}

export function UsageCard() {
  const [summary, setSummary] = useState<UsageSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUsage = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      setSummary(await fetchUsageSummary(signal));
    } catch (caught) {
      if (caught instanceof Error && caught.name === "AbortError") return;
      setError(caught instanceof Error ? caught.message : "We couldn't load your monthly usage.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchUsageSummary(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setSummary(result);
      })
      .catch((caught: unknown) => {
        if (!controller.signal.aborted) {
          setError(caught instanceof Error ? caught.message : "We couldn't load your monthly usage.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const percentage = summary && summary.monthlyLimitUnits > 0
    ? Math.min(100, Math.max(0, (summary.usedUnits / summary.monthlyLimitUnits) * 100))
    : 0;

  return (
    <section
      aria-labelledby="usage-heading"
      className="overflow-hidden rounded-2xl border border-cyan-300/15 bg-gradient-to-br from-cyan-300/[0.07] via-white/[0.025] to-purple-400/[0.06] p-5 sm:p-6"
      data-testid="monthly-usage-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Gauge className="h-4 w-4 text-cyan-300" />
            <h2 id="usage-heading">Your AI allowance</h2>
          </div>
          <p className="mt-1 text-xs text-white/40">
            Monthly usage · {summary ? formatMonth(summary.monthStart, summary.monthEnd) : "Current monthly period"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {summary && (
            <span className="rounded-full border border-cyan-300/20 bg-cyan-300/[0.08] px-3 py-1 text-xs font-medium text-cyan-100">
              {summary.planLabel} plan
            </span>
          )}
          <button
            type="button"
            onClick={() => void loadUsage()}
            disabled={loading}
            aria-label="Refresh usage"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white/55 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {loading && !summary ? (
        <div className="mt-6 space-y-3" aria-live="polite">
          <div className="h-7 w-40 animate-pulse rounded bg-white/10" />
          <div className="h-2 w-full animate-pulse rounded-full bg-white/10" />
          <p className="text-xs text-white/40">Loading your allowance…</p>
        </div>
      ) : error && !summary ? (
        <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200/15 bg-amber-200/[0.05] p-3 text-sm text-amber-100/80" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : summary ? (
        <>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-3xl font-semibold tracking-tight text-white tabular-nums">
                {formatUnits(summary.remainingUnits)}
                <span className="ml-2 text-sm font-normal text-white/45">remaining</span>
              </p>
              <p className="mt-1 text-xs text-white/45">
                of {formatUnits(summary.monthlyLimitUnits)} monthly character units
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-white tabular-nums">{formatUnits(summary.usedUnits)}</p>
              <p className="text-xs text-white/40">used this month</p>
            </div>
          </div>
          <div
            className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-label="Monthly AI allowance used"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(percentage)}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-purple-400 transition-[width] duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-white/35">
            <span>{Math.round(percentage)}% used</span>
            <span>{formatUnits(summary.remainingUnits)} available</span>
          </div>
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-white/[0.07] bg-black/20 p-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300/80" />
            <p className="text-xs leading-5 text-white/45">{summary.accountingNote}</p>
          </div>
          {error && (
            <p className="mt-3 text-xs text-amber-200/75" role="status">
              The last refresh failed. Showing the most recently loaded usage.
            </p>
          )}
        </>
      ) : null}
    </section>
  );
}
