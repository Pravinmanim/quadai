import type { RiskLevel } from "@/lib/types";

interface RiskBadgeProps {
  riskLevel: RiskLevel;
}

const RISK_STYLES: Record<
  RiskLevel,
  {
    label: string;
    containerClass: string;
    badgeClass: string;
  }
> = {
  HIGH: {
    label: "HIGH RISK — STOP AND VERIFY",
    containerClass: "border-red-400 bg-red-950/70 text-red-50",
    badgeClass: "bg-red-600 text-white",
  },
  MEDIUM: {
    label: "MEDIUM RISK — PAUSE AND CHECK",
    containerClass: "border-amber-400 bg-amber-950/60 text-amber-50",
    badgeClass: "bg-amber-600 text-slate-950",
  },
  LOW: {
    label: "LOW WARNINGS — STILL VERIFY",
    containerClass: "border-sky-400 bg-sky-950/60 text-sky-50",
    badgeClass: "bg-sky-600 text-slate-950",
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
        strokeWidth={2.2}
        className="h-7 w-7 shrink-0"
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
        strokeWidth={2.2}
        className="h-7 w-7 shrink-0"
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
      strokeWidth={2.2}
      className="h-7 w-7 shrink-0"
    >
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 12.5l1.8 1.8 3.7-4" />
    </svg>
  );
}

export function RiskBadge({ riskLevel }: RiskBadgeProps) {
  const style = RISK_STYLES[riskLevel];

  return (
    <div
      className={`flex flex-wrap items-center gap-3 rounded-xl border-2 p-4 ${style.containerClass}`}
    >
      <RiskIcon riskLevel={riskLevel} />
      <span
        className={`rounded-md px-3 py-1 text-base font-extrabold tracking-wide ${style.badgeClass}`}
      >
        {style.label}
      </span>
    </div>
  );
}
