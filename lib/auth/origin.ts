import type { NextRequest } from "next/server";

function parseOrigin(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.origin
      : null;
  } catch {
    return null;
  }
}

function configuredApplicationOrigins(request: NextRequest): Set<string> {
  const origins = new Set<string>();

  for (const value of [
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.APP_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
  ]) {
    if (!value) continue;
    const withProtocol = /^https?:\/\//i.test(value)
      ? value
      : `https://${value}`;
    const origin = parseOrigin(withProtocol);
    if (origin) origins.add(origin);
  }

  const requestOrigin = parseOrigin(request.nextUrl.origin);
  if (
    requestOrigin &&
    (new URL(requestOrigin).hostname === "localhost" ||
      new URL(requestOrigin).hostname === "127.0.0.1")
  ) {
    origins.add(requestOrigin);
  }

  return origins;
}

// Authentication redirects use only configured application origins.
// Forwarded headers are considered only when they exactly match an allowlisted
// origin; they are never an allowlist on their own.
export function requestOrigin(request: NextRequest): string {
  const first = (value: string | null) => value?.split(",")[0]?.trim() ?? "";
  const allowed = configuredApplicationOrigins(request);
  if (allowed.size === 0) {
    return request.nextUrl.origin;
  }

  const host = first(request.headers.get("x-forwarded-host")) ||
    first(request.headers.get("host"));
  const forwardedProto = first(request.headers.get("x-forwarded-proto"));
  const proto =
    forwardedProto === "http" || forwardedProto === "https"
      ? forwardedProto
      : request.nextUrl.protocol.replace(":", "");

  if (/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:\d{1,5})?$/i.test(host)) {
    const candidate = `${proto}://${host}`;
    if (allowed.has(candidate)) return candidate;
  }

  const currentOrigin = parseOrigin(request.nextUrl.origin);
  if (currentOrigin && allowed.has(currentOrigin)) {
    return currentOrigin;
  }

  return [...allowed][0];
}

export function isAllowedRequestOrigin(
  origin: string | null,
  applicationOrigin: string,
): boolean {
  if (!origin) return false;
  const candidate = parseOrigin(origin);
  const application = parseOrigin(applicationOrigin);
  if (!candidate || !application) return false;
  return candidate === application;
}
