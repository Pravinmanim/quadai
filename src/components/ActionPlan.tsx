import type { ActionStep } from "@/lib/types";

interface ActionPlanProps {
  steps: ActionStep[];
}

export function ActionPlan({ steps }: ActionPlanProps) {
  return (
    <section aria-labelledby="action-plan-heading" className="space-y-3">
      <h3
        id="action-plan-heading"
        className="text-lg font-bold tracking-tight text-[#F1F5F9]"
      >
        What to do now
      </h3>

      <ol className="space-y-3">
        {steps.map((step) => {
          const isExternal = step.link?.startsWith("https://");
          const isPhone = step.link?.startsWith("tel:");
          return (
            <li
              key={step.priority}
              className={`rounded-[12px] border p-4 space-y-2 ${
                step.urgent
                  ? "border-[#EF4444]/60 bg-[#EF4444]/10"
                  : "border-[#24314F] bg-[#16213A]"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    step.urgent
                      ? "bg-[#EF4444] text-white"
                      : "border border-[#24314F] bg-[#0B1220] text-[#F1F5F9]"
                  }`}
                >
                  {step.priority}
                </span>
                <p className="text-base font-bold text-[#F1F5F9]">
                  {step.title}
                </p>
                {step.urgent && (
                  <span className="rounded-[6px] bg-[#EF4444] px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
                    Urgent
                  </span>
                )}
              </div>

              <p className="text-sm leading-relaxed text-[#F1F5F9]/90">
                {step.detail}
              </p>

              {step.link && (
                <div className="pt-1">
                  <a
                    href={step.link}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className={`inline-flex min-h-12 items-center gap-2 rounded-[12px] px-4 py-2 text-sm font-bold transition-colors ${
                      step.urgent
                        ? "bg-red-600 text-white hover:bg-red-500"
                        : "border border-[#3B82F6]/60 bg-[#0B1220] text-[#93C5FD] hover:border-[#3B82F6]"
                    }`}
                  >
                    {isPhone && (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        className="h-4 w-4 shrink-0"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.95.68l1.4 4.2a1 1 0 01-.47 1.19l-2.1 1.05a11.04 11.04 0 005.52 5.52l1.05-2.1a1 1 0 011.19-.47l4.2 1.4a1 1 0 01.68.95V19a2 2 0 01-2 2h-1C9.72 21 3 14.28 3 6V5z"
                        />
                      </svg>
                    )}
                    <span>
                      {isPhone ? "Call 1930 now" : "Open cybercrime.gov.in"}
                    </span>
                  </a>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
