import { NextResponse } from "next/server";
import { executeAnalyzePipeline } from "@/lib/analyzePipeline";
import { AppError, createApiErrorBody } from "@/lib/errors";
import { checkRateLimit } from "@/lib/rateLimit";
import { validateAnalyzeRequest } from "@/lib/schema";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_REQUEST_BYTES = 4 * 1024 * 1024; // 4 MB (under Vercel 4.5 MB limit)

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "local-client";
}

/** Handles scam analysis requests with validation, rate limiting, caching, and safe fallback. */
export async function POST(request: Request): Promise<NextResponse> {
  try {
    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const contentLength = Number(contentLengthHeader);
      if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
        throw new AppError("PAYLOAD_TOO_LARGE");
      }
    }

    let rawBody: string;
    try {
      rawBody = await request.text();
    } catch {
      throw new AppError("INVALID_JSON");
    }

    if (Buffer.byteLength(rawBody, "utf8") > MAX_REQUEST_BYTES) {
      throw new AppError("PAYLOAD_TOO_LARGE");
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawBody);
    } catch {
      throw new AppError("INVALID_JSON");
    }

    const validatedRequest = validateAnalyzeRequest(parsedJson);

    const rate = checkRateLimit(getClientIp(request));
    if (!rate.allowed) {
      const res = NextResponse.json(createApiErrorBody("RATE_LIMITED"), {
        status: 429,
      });
      res.headers.set("Retry-After", String(rate.retryAfterSeconds));
      return res;
    }

    const result = await executeAnalyzePipeline(validatedRequest);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof AppError) {
      console.warn(`[api/analyze] errorCode=${error.code}`);
      return NextResponse.json(
        createApiErrorBody(error.code, error.message),
        { status: error.status }
      );
    }

    console.error("[api/analyze] errorCode=INTERNAL_ERROR");
    return NextResponse.json(createApiErrorBody("INTERNAL_ERROR"), {
      status: 500,
    });
  }
}

function methodNotAllowed(): NextResponse {
  return NextResponse.json(createApiErrorBody("METHOD_NOT_ALLOWED"), {
    status: 405,
  });
}

export const GET = methodNotAllowed;
export const PUT = methodNotAllowed;
export const DELETE = methodNotAllowed;
export const PATCH = methodNotAllowed;
