import { z } from "zod";
import { BENCHMARK_ACTIONS } from "@/lib/ai/benchmark-access-policy";
import { authorizeCurrentBenchmarkUser } from "@/lib/ai/benchmark-access-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const requestSchema = z.object({
  datasetId: z.string().regex(/^[a-z][a-z0-9-]{2,79}$/),
  action: z.enum(BENCHMARK_ACTIONS),
}).strict();

function response(body: Record<string, unknown>, status: number) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
      Pragma: "no-cache",
      Vary: "Cookie",
    },
  });
}

export async function POST(request: Request) {
  // This endpoint is browser-session authenticated; require a same-origin
  // Origin header to prevent cross-site form submissions.
  const origin = request.headers.get("origin");
  if (!origin) return response({ error: "Forbidden." }, 403);
  try {
    if (new URL(origin).origin !== new URL(request.url).origin) {
      return response({ error: "Forbidden." }, 403);
    }
  } catch {
    return response({ error: "Forbidden." }, 403);
  }

  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    if (!/^\\d+$/.test(declaredLength)) {
      return response({ error: "Invalid request." }, 400);
    }
    if (Number(declaredLength) > 4096) {
      return response({ error: "Request too large." }, 413);
    }
  }

  // Enforce the body ceiling while streaming; do not buffer an unbounded body
  // with request.text() before checking its length.
  const reader = request.body?.getReader();
  if (!reader) return response({ error: "Invalid request." }, 400);
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > 4096) {
        await reader.cancel();
        return response({ error: "Request too large." }, 413);
      }
      chunks.push(value);
    }
  } catch {
    return response({ error: "Invalid request." }, 400);
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let json: unknown;
  try {
    json = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(body));
  } catch {
    return response({ error: "Invalid request." }, 400);
  }

  const parsed = requestSchema.safeParse(json);
  if (!parsed.success) return response({ error: "Invalid request." }, 400);

  let result: Awaited<ReturnType<typeof authorizeCurrentBenchmarkUser>>;
  try {
    result = await authorizeCurrentBenchmarkUser(parsed.data);
  } catch {
    return response({ error: "Benchmark reviewer access is not configured." }, 503);
  }
  if (result.status === "unauthenticated") {
    return response({ error: "Authentication required." }, 401);
  }
  if (result.status === "unavailable") {
    return response({ error: "Benchmark reviewer access is not configured." }, 503);
  }
  if (result.status === "denied") {
    return response({ error: "Access denied." }, 403);
  }
  return response({ authorized: true }, 200);
}
