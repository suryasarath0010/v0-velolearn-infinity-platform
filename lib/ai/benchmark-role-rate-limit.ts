export function parseBenchmarkRoleRateLimitDetails(
  details: unknown,
): { retryAfterSeconds: string } | null {
  if (typeof details !== "string" || details.length > 4096) return null;

  try {
    const parsed: unknown = JSON.parse(details);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;

    const record = parsed as Record<string, unknown>;
    if (record.status !== 429) return null;

    const headers = record.headers;
    if (!headers || typeof headers !== "object" || Array.isArray(headers)) {
      return { retryAfterSeconds: "3600" };
    }

    const retryAfter = (headers as Record<string, unknown>)["Retry-After"];
    if (typeof retryAfter === "string" && /^\d{1,6}$/.test(retryAfter)) {
      return { retryAfterSeconds: retryAfter };
    }

    return { retryAfterSeconds: "3600" };
  } catch {
    return null;
  }
}
