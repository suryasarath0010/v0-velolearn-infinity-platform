import { z } from "zod";
import { manageCurrentBenchmarkRole } from "@/lib/ai/benchmark-role-management-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const requestSchema = z.object({
  operation: z.enum(["grant", "revoke"]),
  targetUserId: z.string().uuid(),
  role: z.enum(["reviewer", "adjudicator", "privacy_reviewer"]),
  datasetId: z.string().regex(/^[a-z][a-z0-9-]{2,79}$/),
  assignmentId: z.string().uuid().nullable(),
  reasonCode: z.enum(["project_assignment", "review_complete", "access_expired", "policy_violation", "correction"]),
}).strict().superRefine((value, context) => {
  if (value.operation === "grant" && value.assignmentId !== null) {
    context.addIssue({ code: "custom", path: ["assignmentId"], message: "Grant must not include an assignment ID." });
  }
  if (value.operation === "revoke" && value.assignmentId === null) {
    context.addIssue({ code: "custom", path: ["assignmentId"], message: "Revocation requires an assignment ID." });
  }
});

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
  const parsed = requestSchema.safeParse(json);
  if (!parsed.success) return response({ error: "Invalid request." }, 400);

  try {
    const result = await manageCurrentBenchmarkRole(parsed.data);
    if (result.status === "unauthenticated") return response({ error: "Authentication required." }, 401);
    if (result.status === "forbidden") return response({ error: "Access denied." }, 403);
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
