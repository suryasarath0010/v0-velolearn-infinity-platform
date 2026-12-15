import { createClient } from "@/lib/supabase/server";
import {
  onboardingProfileUpdateSchema,
  storedOnboardingProfileSchema,
} from "@/lib/onboarding/profile";
import { isAuthConfigured } from "@/lib/supabase/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 8192;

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

function hasSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

async function readJson(request: Request): Promise<unknown | Response> {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    if (!/^\d+$/.test(declaredLength)) return response({ error: "Invalid request." }, 400);
    if (Number(declaredLength) > MAX_BODY_BYTES) return response({ error: "Request too large." }, 413);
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
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel();
        return response({ error: "Request too large." }, 413);
      }
      chunks.push(value);
    }
  } catch {
    return response({ error: "Invalid request." }, 400);
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return response({ error: "Invalid request." }, 400);
  }
}

async function getAuthenticatedClient() {
  if (!isAuthConfigured()) return { response: response({ error: "Profile storage is not configured." }, 503) };
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return { response: response({ error: "Authentication required." }, 401) };
    return { supabase, user: data.user };
  } catch {
    return { response: response({ error: "Profile storage is unavailable." }, 503) };
  }
}

export async function GET() {
  const auth = await getAuthenticatedClient();
  if ("response" in auth) return auth.response;

  const raw = auth.user.user_metadata?.velolearn_onboarding;
  const parsed = storedOnboardingProfileSchema.safeParse(raw);
  return response({ profile: parsed.success ? parsed.data : null }, 200);
}

export async function PUT(request: Request) {
  if (!hasSameOrigin(request)) return response({ error: "Forbidden." }, 403);

  const raw = await readJson(request);
  if (raw instanceof Response) return raw;
  const parsed = onboardingProfileUpdateSchema.safeParse(raw);
  if (!parsed.success) return response({ error: "Invalid profile data." }, 400);

  const auth = await getAuthenticatedClient();
  if ("response" in auth) return auth.response;

  const now = new Date().toISOString();
  const previous = storedOnboardingProfileSchema.safeParse(auth.user.user_metadata?.velolearn_onboarding);
  const stored = {
    version: 1 as const,
    currentStep: parsed.data.currentStep,
    completed: parsed.data.completed,
    completedAt: parsed.data.completed
      ? previous.success && previous.data.completedAt
        ? previous.data.completedAt
        : now
      : null,
    updatedAt: now,
    data: parsed.data.data,
  };

  const { data, error } = await auth.supabase.auth.updateUser({
    data: { velolearn_onboarding: stored },
  });
  if (error || !data.user) return response({ error: "We couldn't save your progress. Please try again." }, 503);

  return response({ profile: stored }, 200);
}
