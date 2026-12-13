export type RateLimitResult =
  | { allowed: true; remaining: number; retryAfterSeconds: number }
  | { allowed: false; remaining: 0; retryAfterSeconds: number; reason: "limited" | "unavailable" };

type RpcClient = {
  rpc(
    functionName: string,
    params: Record<string, unknown>,
  ): PromiseLike<{ data: unknown; error: unknown }>;
};

export async function consumeSharedRateLimit(
  bucketKey: string,
  limit: number,
  windowSeconds: number,
  client: RpcClient | null,
): Promise<RateLimitResult> {
  if (!client) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: windowSeconds,
      reason: "unavailable",
    };
  }

  try {
    const { data, error } = await Promise.resolve(
      client.rpc("consume_security_rate_limit", {
        p_bucket_key: bucketKey,
        p_limit: limit,
        p_window_seconds: windowSeconds,
      }),
    );
    if (error) throw error;

    const result = Array.isArray(data) ? data[0] : data;
    if (
      !result ||
      typeof result !== "object" ||
      !("allowed" in result) ||
      typeof result.allowed !== "boolean"
    ) {
      throw new Error("Invalid rate-limit response");
    }

    const remaining =
      "remaining" in result && typeof result.remaining === "number"
        ? result.remaining
        : 0;
    const retryAfterSeconds =
      "retry_after_seconds" in result &&
      typeof result.retry_after_seconds === "number"
        ? result.retry_after_seconds
        : windowSeconds;

    return result.allowed
      ? { allowed: true, remaining, retryAfterSeconds }
      : {
          allowed: false,
          remaining: 0,
          retryAfterSeconds,
          reason: "limited",
        };
  } catch {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: windowSeconds,
      reason: "unavailable",
    };
  }
}
