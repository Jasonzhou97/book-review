import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { getAuthUrl, isConfigured } from "@/lib/google-drive";

// Kicks off the OAuth consent flow. `returnTo` is where we send the user back
// after they authorize (defaults to the dashboard).
export async function GET(req: NextRequest) {
  const returnTo = req.nextUrl.searchParams.get("returnTo") || "/";
  const origin = req.nextUrl.origin;

  if (!isConfigured()) {
    return NextResponse.redirect(
      `${origin}${returnTo}?drive=unconfigured`,
    );
  }

  const nonce = crypto.randomBytes(16).toString("hex");
  const state = Buffer.from(JSON.stringify({ returnTo, nonce })).toString(
    "base64url",
  );

  cookies().set("g_oauth_nonce", nonce, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });

  return NextResponse.redirect(getAuthUrl(state));
}
