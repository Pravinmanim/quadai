import { buildActionPlan } from "./actionPlan";
import { getDefaultAiAnalyzer, type AiAnalyzer } from "./ai/gemini";
import { buildAnalysisCacheKey, getCachedResult, setCachedResult } from "./cache";
import { mergeSignals, verifyEvidence } from "./evidence";
import { buildFamilyMessage } from "./familyMessage";
import { runPrescan } from "./prescan";
import { computeRisk, LOW_RISK_MESSAGE } from "./risk";
import type {
  AnalysisResult,
  AnalyzeRequest,
  ClaimedAuthority,
  RiskLevel,
  ScamCategory,
} from "./types";
import { getVerifyAdvice } from "./verifyAdvice";

function buildQuickCheckSummary(
  riskLevel: RiskLevel,
  category: ScamCategory
): string {
  if (riskLevel === "LOW") return LOW_RISK_MESSAGE;
  if (category === "digital_arrest") {
    return "This looks like a digital arrest scam. Real police and courts never conduct arrests or take payments over a video call.";
  }
  if (riskLevel === "HIGH") {
    return "Strong scam warning signs were found in this message. Pause right now and follow the urgent steps below before taking any action.";
  }
  return "Some warning signs were found in this message. Pause and verify independently before sharing details or sending money.";
}

function sanitizeSummary(summary: string, riskLevel: RiskLevel): string {
  if (riskLevel === "LOW" && /\bsafe\b/i.test(summary)) {
    return LOW_RISK_MESSAGE;
  }
  return summary;
}

/** Runs cache lookup, local prescan, optional Gemini extraction, risk scoring, and response assembly. */
export async function executeAnalyzePipeline(
  validatedRequest: AnalyzeRequest,
  analyzer: AiAnalyzer = getDefaultAiAnalyzer()
): Promise<AnalysisResult> {
  const cacheKey = buildAnalysisCacheKey(validatedRequest);
  const cached = getCachedResult(cacheKey);
  if (cached) {
    return cached;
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
    const aiAnalysis = await analyzer.analyze({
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

  summary =
    analysisMode === "quick_check" || !summary
      ? buildQuickCheckSummary(riskLevel, finalCategory)
      : sanitizeSummary(summary, riskLevel);

  const result: AnalysisResult = {
    riskLevel,
    category: finalCategory,
    summary,
    signals: finalSignals,
    actionPlan: buildActionPlan(
      validatedRequest.safePause,
      riskLevel,
      finalAuthority
    ),
    verifyAdvice: getVerifyAdvice(finalAuthority),
    familyMessage: buildFamilyMessage(
      finalCategory,
      finalSignals,
      riskLevel,
      validatedRequest.safePause
    ),
    analysisMode,
    notices,
  };

  setCachedResult(cacheKey, result);
  return result;
}
