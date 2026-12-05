import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Reports server liveness and whether an AI API key is configured without exposing secrets. */
export async function GET(): Promise<NextResponse> {
  const aiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
  return NextResponse.json({ ok: true, aiConfigured }, { status: 200 });
}
