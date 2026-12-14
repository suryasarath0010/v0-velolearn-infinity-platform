import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAuthConfigured } from "@/lib/supabase/config";
import { isAllowedRequestOrigin } from "@/lib/auth/origin";
import { consumeSharedRateLimit } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";

const json = (body: object, status: number) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: NextRequest) {
  if (!isAuthConfigured()) {
    return json({ error: "Accounts aren't set up on this deployment yet." }, 501);
  }

  // Basic cross-site request protection: the request must come from this site.
  const origin = request.headers.get("origin");
  if (!isAllowedRequestOrigin(origin, request)) {
    return json({ error: "Request not allowed." }, 403);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return json({ error: "Please sign in first." }, 401);

  // Check the privileged client before rate limiting so missing service-role
  // configuration gets the documented "not enabled" response, not a generic
  // rate-limit infrastructure error. Keep this client for the whole request.
  const admin = createAdminClient();
  if (!admin) {
    return json(
      { error: "Account deletion isn't enabled on this deployment yet." },
      501,
    );
  }

  const limit = await consumeSharedRateLimit(
    `account-delete:${data.user.id}`,
    5,
    10 * 60,
    admin,
  );
  if (!limit.allowed) {
    return json(
      {
        error: limit.reason === "unavailable"
          ? "Account deletion is temporarily unavailable."
          : "Too many deletion attempts. Please wait before trying again.",
      },
      limit.reason === "unavailable" ? 503 : 429,
    );
  }

  let confirm: unknown;
  try {
    confirm = (await request.json()).confirm;
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  if (confirm !== "DELETE") {
    return json({ error: 'Type "DELETE" to confirm.' }, 400);
  }

  // Revoke refresh sessions before deleting the Auth user. Deleting a user
  // alone does not immediately invalidate already-issued access JWTs.
  const { error: signOutError } = await supabase.auth.signOut({ scope: "global" });
  if (signOutError) {
    return json(
      { error: "We couldn't securely sign out your active sessions. Please try again." },
      503,
    );
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(data.user.id);
  if (deleteError) {
    return json(
      { error: "We couldn't finish deleting your account. Please sign in again and retry." },
      500,
    );
  }
  return json({ ok: true }, 200);
}
