import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { handleCallback } from "@/lib/google-drive";

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const params = req.nextUrl.searchParams;
  const code = params.get("code");
  const error = params.get("error");
  const rawState = params.get("state");

  let returnTo = "/";
  let nonce: string | undefined;
  if (rawState) {
    try {
      const decoded = JSON.parse(
        Buffer.from(rawState, "base64url").toString("utf8"),
      );
      if (typeof decoded.returnTo === "string") returnTo = decoded.returnTo;
      nonce = decoded.nonce;
    } catch {
      // ignore malformed state
    }
  }

  const cookieNonce = cookies().get("g_oauth_nonce")?.value;
  cookies().delete("g_oauth_nonce");

  const back = (query: string) =>
    NextResponse.redirect(`${origin}${returnTo}?${query}`);

  if (error) return back(`drive=error&msg=${encodeURIComponent(error)}`);
  if (!code) return back("drive=error&msg=missing_code");
  if (!nonce || nonce !== cookieNonce) {
    return back("drive=error&msg=state_mismatch");
  }

  try {
    await handleCallback(code);
    return back("drive=connected");
  } catch (err) {
    const msg = err instanceof Error ? err.message : "auth_failed";
    return back(`drive=error&msg=${encodeURIComponent(msg)}`);
  }
}
