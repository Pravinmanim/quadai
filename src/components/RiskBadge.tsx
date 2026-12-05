import type { RiskLevel } from "@/lib/types";

interface RiskBadgeProps {
  riskLevel: RiskLevel;
  summary?: string;
}

const RISK_STYLES: Record<
  RiskLevel,
  {
    title: string;
    containerClass: string;
    iconBgClass: string;
    chipClass: string;
  }
> = {
  HIGH: {
    title: "HIGH RISK",
    containerClass:
      "border-[#EF4444]/60 bg-[#EF4444]/12 text-[#F1F5F9]",
    iconBgClass: "bg-[#EF4444]/20 text-[#FCA5A5]",
    chipClass: "bg-[#EF4444] text-white",
  },
  MEDIUM: {
    title: "MEDIUM RISK",
    containerClass:
      "border-[#F59E0B]/60 bg-[#F59E0B]/12 text-[#F1F5F9]",
    iconBgClass: "bg-[#F59E0B]/20 text-[#FCD34D]",
    chipClass: "bg-[#F59E0B] text-[#0B1220]",
  },
  LOW: {
    title: "LOW RISK — STILL VERIFY",
    containerClass:
      "border-[#22C55E]/60 bg-[#22C55E]/12 text-[#F1F5F9]",
    iconBgClass: "bg-[#22C55E]/20 text-[#86EFAC]",
    chipClass: "bg-[#22C55E] text-[#0B1220]",
  },
};

function RiskIcon({ riskLevel }: { riskLevel: RiskLevel }) {
  if (riskLevel === "HIGH") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        className="h-7 w-7"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 9v4m0 4h.01M10.3 3.9L2.5 17.5A2 2 0 004.2 20.5h15.6a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"
        />
      </svg>
    );
  }

  if (riskLevel === "MEDIUM") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        className="h-7 w-7"
      >
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" d="M12 8v5m0 3h.01" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className="h-7 w-7"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3l7 3v5c0 5-3.2 8.7-7 10-3.8-1.3-7-5-7-10V6l7-3z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.5 12.5l1.8 1.8 3.7-4"
      />
    </svg>
  );
}

export function RiskBadge({ riskLevel, summary }: RiskBadgeProps) {
  const style = RISK_STYLES[riskLevel];

  return (
    <div
      className={`rounded-[16px] border p-4 space-y-2.5 ${style.containerClass}`}
    >
      <div className="flex items-center gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] ${style.iconBgClass}`}
        >
          <RiskIcon riskLevel={riskLevel} />
        </span>
        <span
          className={`inline-flex rounded-[8px] px-3 py-1 text-sm font-extrabold tracking-wide ${style.chipClass}`}
        >
          {style.title}
        </span>
      </div>

      {summary && (
        <p className="text-base font-medium leading-relaxed text-[#F1F5F9]">
          {summary}
        </p>
      )}
    </div>
  );
}
