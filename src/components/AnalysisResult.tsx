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
    <section
      aria-labelledby="analysis-result-heading"
      aria-live={result.riskLevel === "HIGH" ? "assertive" : "polite"}
      className="rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-6 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="analysis-result-heading"
          className="text-2xl font-bold text-slate-50"
        >
          Safety check result
        </h2>

        <span
          className={`rounded-md border px-3 py-1 text-xs font-semibold ${
            result.analysisMode === "ai"
              ? "border-sky-400/60 bg-sky-950 text-sky-200"
              : "border-amber-400/60 bg-amber-950 text-amber-200"
          }`}
        >
          {result.analysisMode === "ai"
            ? "AI + Rules Check"
            : "Quick Check (Offline Rules Only)"}
        </span>
      </div>

      <RiskBadge riskLevel={result.riskLevel} />

      <div className="space-y-3">
        <p className="text-lg leading-relaxed text-slate-100">
          {result.summary}
        </p>

        <ReadAloud
          riskLevel={result.riskLevel}
          summary={result.summary}
          actionPlan={result.actionPlan}
        />
      </div>

      {result.notices.length > 0 && (
        <div
          role="status"
          className="rounded-lg border border-amber-400/60 bg-amber-950/50 p-3 text-sm text-amber-100 space-y-1"
        >
          {result.notices.map((notice, idx) => (
            <p key={idx}>{notice}</p>
          ))}
        </div>
      )}

      <ActionPlan steps={result.actionPlan} />

      <RedFlagList signals={result.signals} />

      <VerifyAdvice advice={result.verifyAdvice} />

      <FamilyShield message={result.familyMessage} />

      <p className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-slate-300">
        Important limit: ScamShield cannot tell if a voice or face on a call is
        AI-generated. Even if someone sounds or looks real, verify using an
        official number you know.
      </p>
    </section>
  );
}
