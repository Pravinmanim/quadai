import { NextResponse } from "next/server";
import { buildActionPlan } from "@/lib/actionPlan";
import { getDefaultAiAnalyzer } from "@/lib/ai/gemini";
import { AppError, createApiErrorBody } from "@/lib/errors";
import { mergeSignals, verifyEvidence } from "@/lib/evidence";
import { buildFamilyMessage } from "@/lib/familyMessage";
import { runPrescan } from "@/lib/prescan";
import { checkRateLimit } from "@/lib/rateLimit";
import { computeRisk, LOW_RISK_MESSAGE } from "@/lib/risk";
import { validateAnalyzeRequest } from "@/lib/schema";
import type {
  AnalysisResult,
  ClaimedAuthority,
  RiskLevel,
  ScamCategory,
} from "@/lib/types";
import { getVerifyAdvice } from "@/lib/verifyAdvice";

const MAX_REQUEST_BYTES = 4 * 1024 * 1024; // 4 MB (under Vercel 4.5 MB limit)

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local-client";
}

function buildQuickCheckSummary(
  riskLevel: RiskLevel,
  category: ScamCategory
): string {
  if (riskLevel === "LOW") {
    return LOW_RISK_MESSAGE;
  }
  if (category === "digital_arrest") {
    return "This looks like a digital arrest scam. Real police and courts never conduct arrests or take payments over a video call.";
  }
  if (riskLevel === "HIGH") {
    return "Strong scam warning signs were found in this message. Pause right now and follow the urgent steps below before taking any action.";
  }
  return "Some warning signs were found in this message. Pause and verify independently before sharing details or sending money.";
}

function sanitizeSummary(summary: string, riskLevel: RiskLevel): string {
  if (riskLevel === "LOW") {
    if (/\bsafe\b/i.test(summary)) {
      return LOW_RISK_MESSAGE;
    }
    return summary;
  }
  return summary;
}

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

    const prescan = runPrescan(validatedRequest.text);
    const prescanFloor = computeRisk(
      prescan.signals,
      prescan.categoryHint,
      validatedRequest.safePause
    );

    let finalSignals = prescan.signals;
    let finalCategory: ScamCategory = prescan.categoryHint;
    let finalAuthority: ClaimedAuthority = prescan.authorityHint;
    let analysisMode: AnalysisResult["analysisMode"] = "quick_check";
    let summary = "";
    const notices: string[] = [];

    try {
      const aiAnalysis = await getDefaultAiAnalyzer().analyze({
        text: validatedRequest.text,
        images: validatedRequest.images,
      });

      const verifiedAiSignals = verifyEvidence(
        aiAnalysis.signals,
        validatedRequest.text
      );
      finalSignals = mergeSignals(prescan.signals, verifiedAiSignals);

      if (prescan.categoryHint === "digital_arrest") {
        finalCategory = "digital_arrest";
      } else if (aiAnalysis.scamCategory !== "none") {
        finalCategory = aiAnalysis.scamCategory;
      }

      if (prescan.authorityHint !== "none") {
        finalAuthority = prescan.authorityHint;
      } else if (aiAnalysis.claimedAuthority !== "none") {
        finalAuthority = aiAnalysis.claimedAuthority;
      }

      analysisMode = "ai";
      summary = aiAnalysis.summaryForUser;

      if (aiAnalysis.unreadableScreenshot) {
        notices.push(
          "Screenshot was hard to read. If possible, paste the message text as well."
        );
      }
      if (aiAnalysis.uncertainty === "high") {
        notices.push(
          "Details were limited, so verify independently before acting."
        );
      }
    } catch {
      analysisMode = "quick_check";
      notices.push("Quick check only — AI analysis unavailable");
    }

    const riskLevel = computeRisk(
      finalSignals,
      finalCategory,
      validatedRequest.safePause,
      prescanFloor
    );

    if (analysisMode === "quick_check" || !summary) {
      summary = buildQuickCheckSummary(riskLevel, finalCategory);
    } else {
      summary = sanitizeSummary(summary, riskLevel);
    }

    const verifyAdvice = getVerifyAdvice(finalAuthority);
    const actionPlan = buildActionPlan(
      validatedRequest.safePause,
      riskLevel,
      finalAuthority
    );
    const familyMessage = buildFamilyMessage(
      finalCategory,
      finalSignals,
      riskLevel,
      validatedRequest.safePause
    );

    const responseBody: AnalysisResult = {
      riskLevel,
      category: finalCategory,
      summary,
      signals: finalSignals,
      actionPlan,
      verifyAdvice,
      familyMessage,
      analysisMode,
      notices,
    };

    return NextResponse.json(responseBody, { status: 200 });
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
