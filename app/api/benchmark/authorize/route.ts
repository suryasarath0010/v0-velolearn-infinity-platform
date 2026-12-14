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
  // This is a read-only authorization check, but still reject cross-origin
  // browser submissions. Non-browser callers without Origin are not trusted
  // for identity; Supabase Auth remains mandatory in the service.
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return response({ error: "Forbidden." }, 403);
      }
    } catch {
      return response({ error: "Forbidden." }, 403);
    }
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return response({ error: "Invalid request." }, 400);
  }
  if (raw.length > 4096) return response({ error: "Request too large." }, 413);

  let json: unknown;
  try {
    json = JSON.parse(raw);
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
