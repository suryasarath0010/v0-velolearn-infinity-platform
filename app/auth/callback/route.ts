import type { NextRequest } from "next/server";
import { handleAuthLink } from "@/lib/auth/handle-link";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  return handleAuthLink(request);
}
