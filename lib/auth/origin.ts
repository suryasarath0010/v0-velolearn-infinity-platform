import type { NextRequest } from "next/server";

// The public address the visitor used. Behind Vercel or the Codespaces port
// forwarder the server only sees an internal address, so prefer the forwarded
// host. The value is only ever used to send the same visitor back to the same
// site, and its characters are validated.
export function requestOrigin(request: NextRequest): string {
  const first = (value: string | null) => value?.split(",")[0]?.trim() ?? "";
  const host = first(request.headers.get("x-forwarded-host")) || first(request.headers.get("host"));
  const forwardedProto = first(request.headers.get("x-forwarded-proto"));
  const proto =
    forwardedProto === "http" || forwardedProto === "https"
      ? forwardedProto
      : request.nextUrl.protocol.replace(":", "");

  if (!/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:\d{1,5})?$/i.test(host)) {
    return request.nextUrl.origin;
  }
  return `${proto}://${host}`;
}
