import { manageCurrentBenchmarkRole } from "@/lib/ai/benchmark-role-management-service";
import { benchmarkRoleManagementRequestSchema, hasSameOrigin } from "@/lib/ai/benchmark-role-request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function response(body: Record<string, unknown>, status: number, extraHeaders: Record<string, string> = {}) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
      Pragma: "no-cache",
      Vary: "Cookie",
      ...extraHeaders,
    },
  });
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return response({ error: "Forbidden." }, 403);

  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    if (!/^\d+$/.test(declaredLength)) return response({ error: "Invalid request." }, 400);
    if (Number(declaredLength) > 4096) return response({ error: "Request too large." }, 413);
  }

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
  const parsed = benchmarkRoleManagementRequestSchema.safeParse(json);
  if (!parsed.success) return response({ error: "Invalid request." }, 400);

  try {
    const result = await manageCurrentBenchmarkRole(parsed.data);
    if (result.status === "unauthenticated") return response({ error: "Authentication required." }, 401);
    if (result.status === "forbidden") return response({ error: "Access denied." }, 403);
    if (result.status === "rate_limited") {
      return response({ error: "Too many role changes. Try again later." }, 429, {
        "Retry-After": result.retryAfterSeconds,
      });
    }
    if (result.status === "conflict") return response({ error: "An active assignment already exists." }, 409);
    if (result.status === "not_found") return response({ error: "Active assignment was not found." }, 404);
    if (result.status === "unavailable") return response({ error: "Role management is not configured." }, 503);
    return response({
      assignmentId: result.assignmentId,
      operation: result.operation,
      occurredAt: result.occurredAt,
    }, 200);
  } catch {
    return response({ error: "Role management is not configured." }, 503);
  }
}
