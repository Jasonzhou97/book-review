import { NextRequest, NextResponse } from "next/server";
import { disconnect } from "@/lib/google-drive";

export async function POST(req: NextRequest) {
  await disconnect();
  const returnTo = req.nextUrl.searchParams.get("returnTo") || "/";
  return NextResponse.json({ ok: true, returnTo });
}
