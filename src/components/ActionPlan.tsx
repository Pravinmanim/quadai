import type { ActionStep } from "@/lib/types";

interface ActionPlanProps {
  steps: ActionStep[];
}

export function ActionPlan({ steps }: ActionPlanProps) {
  return (
    <section aria-labelledby="action-plan-heading" className="space-y-3">
      <h3
        id="action-plan-heading"
        className="text-xl font-bold text-slate-50"
      >
        What to do now
      </h3>

      <ol className="space-y-3">
        {steps.map((step) => {
          const isExternal = step.link?.startsWith("https://");
          return (
            <li
              key={step.priority}
              className={`rounded-xl border p-4 space-y-2 ${
                step.urgent
                  ? "border-red-400 bg-red-950/40"
                  : "border-slate-700 bg-slate-950"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-sm font-bold text-slate-100">
                  {step.priority}
                </span>
                <p className="text-lg font-bold text-slate-50">{step.title}</p>
                {step.urgent && (
                  <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
                    Urgent
                  </span>
                )}
              </div>

              <p className="text-base leading-relaxed text-slate-200">
                {step.detail}
              </p>

              {step.link && (
                <div className="pt-1">
                  <a
                    href={step.link}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className={`inline-flex min-h-12 items-center rounded-lg px-4 py-2 text-sm font-bold ${
                      step.urgent
                        ? "bg-red-600 text-white hover:bg-red-500"
                        : "border border-sky-400 bg-sky-950 text-sky-100 hover:bg-sky-900"
                    }`}
                  >
                    {step.link.startsWith("tel:")
                      ? "Call 1930 now"
                      : "Open cybercrime.gov.in"}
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
