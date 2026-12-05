import type { AnalysisResult as AnalysisResultData } from "@/lib/types";
import { ActionPlan } from "./ActionPlan";
import { FamilyShield } from "./FamilyShield";
import { ReadAloud } from "./ReadAloud";
import { RedFlagList } from "./RedFlagList";
import { RiskBadge } from "./RiskBadge";
import { VerifyAdvice } from "./VerifyAdvice";

interface AnalysisResultProps {
  result: AnalysisResultData;
}

export function AnalysisResult({ result }: AnalysisResultProps) {
  return (
    <div
      aria-live={result.riskLevel === "HIGH" ? "assertive" : "polite"}
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="analysis-result-heading"
          className="text-xl font-bold tracking-tight text-[#F1F5F9]"
        >
          Safety check result
        </h2>

        <span
          className={`rounded-[8px] border px-2.5 py-1 text-xs font-semibold ${
            result.analysisMode === "ai"
              ? "border-[#3B82F6]/40 bg-[#3B82F6]/10 text-[#93C5FD]"
              : "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FCD34D]"
          }`}
        >
          {result.analysisMode === "ai" ? "AI analysis" : "Quick check only"}
        </span>
      </div>

      <RiskBadge riskLevel={result.riskLevel} summary={result.summary} />

      {result.notices.length > 0 && (
        <div
          role="status"
          className="rounded-[12px] border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3 text-xs text-[#FCD34D] space-y-1"
        >
          {result.notices.map((notice, idx) => (
            <p key={idx}>{notice}</p>
          ))}
        </div>
      )}

      <ActionPlan steps={result.actionPlan} />

      <RedFlagList signals={result.signals} />

      <VerifyAdvice advice={result.verifyAdvice} />

      <div className="space-y-3">
        <FamilyShield message={result.familyMessage} />
        <ReadAloud
          riskLevel={result.riskLevel}
          summary={result.summary}
          actionPlan={result.actionPlan}
        />
      </div>

      <p className="text-xs leading-relaxed text-[#94A3B8]">
        Limit: ScamShield cannot tell if a voice or face on a call is
        AI-generated. Even if someone sounds or looks real, always verify via an
        official number you know.
      </p>
    </div>
  );
}
