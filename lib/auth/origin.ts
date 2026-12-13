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

export function configuredApplicationOrigins(
  env: NodeJS.ProcessEnv = process.env,
): Set<string> {
  const origins = new Set<string>();

  for (const value of [
    env.NEXT_PUBLIC_APP_URL,
    env.APP_URL,
  ]) {
    if (!value) continue;
    const withProtocol = /^https?:\/\//i.test(value)
      ? value
      : `https://${value}`;
    const origin = parseOrigin(withProtocol);
    if (origin) origins.add(origin);
  }
  return origins;
}

export function resolveApplicationOrigin(
  requestOrigin: string,
  env: NodeJS.ProcessEnv = process.env,
): string | null {
  const current = parseOrigin(requestOrigin);
  const allowed = configuredApplicationOrigins(env);
  if (allowed.size > 0) {
    if (current && allowed.has(current)) return current;
    return [...allowed][0];
  }

  if (env.NODE_ENV !== "production" && current) {
    const hostname = new URL(current).hostname;
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return current;
    }
  }
  return null;
}

// Authentication redirects use only configured application origins in
// production. Forwarded headers are never treated as an origin allowlist.
export function requestOrigin(request: NextRequest): string {
  return resolveApplicationOrigin(request.nextUrl.origin) || "";
}

export function isAllowedRequestOrigin(
  origin: string | null,
  applicationOrigin: string | NextRequest,
): boolean {
  if (!origin) return false;
  const candidate = parseOrigin(origin);
  if (!candidate) return false;

  if (typeof applicationOrigin !== "string") {
    const resolved = resolveApplicationOrigin(applicationOrigin.nextUrl.origin);
    return Boolean(resolved && candidate === resolved);
  }

  const application = parseOrigin(applicationOrigin);
  return Boolean(application && candidate === application);
}
