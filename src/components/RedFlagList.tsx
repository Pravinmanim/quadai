import type { Signal, SignalType } from "@/lib/types";

interface RedFlagListProps {
  signals: Signal[];
}

const SIGNAL_TITLES: Record<SignalType, string> = {
  authority_impersonation: "Authority impersonation",
  urgency: "Urgent pressure",
  threat: "Threat or intimidation",
  secrecy_isolation: "Secrecy & isolation",
  money_request: "Money request",
  credential_request: "OTP / PIN request",
  suspicious_link: "Suspicious link",
  stay_on_call: "Stay on call tactic",
  too_good_to_be_true: "Unrealistic promise",
  prompt_injection_attempt: "Tamper attempt",
};

export function RedFlagList({ signals }: RedFlagListProps) {
  return (
    <section aria-labelledby="red-flags-heading" className="space-y-3">
      <h3
        id="red-flags-heading"
        className="text-lg font-bold tracking-tight text-[#F1F5F9]"
      >
        Why we think this
      </h3>

      {signals.length === 0 ? (
        <p className="ss-raised p-4 text-sm text-[#94A3B8]">
          No classic warning patterns were matched in the text provided. Always
          verify independently if anything still feels off.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {signals.map((signal) => {
            const sourceText =
              signal.source === "screenshot"
                ? "Seen in screenshot"
                : "Matched in your text";
            return (
              <li
                key={signal.type}
                className="ss-raised p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#EF4444]/40 bg-[#EF4444]/10 px-2.5 py-1 text-xs font-bold text-[#FCA5A5]">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      className="h-3.5 w-3.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 9v4m0 4h.01M10.3 3.9L2.5 17.5A2 2 0 004.2 20.5h15.6a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"
                      />
                    </svg>
                    {SIGNAL_TITLES[signal.type]}
                  </span>

                  <span
                    className={`rounded-[8px] border px-2.5 py-0.5 text-xs font-medium ${
                      signal.source === "screenshot"
                        ? "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FCD34D]"
                        : "border-[#3B82F6]/40 bg-[#3B82F6]/10 text-[#93C5FD]"
                    }`}
                  >
                    {sourceText}
                  </span>
                </div>

                {signal.evidenceQuote && (
                  <blockquote className="rounded-[8px] border-l-4 border-[#3B82F6] bg-[#0B1220] px-3 py-2 text-sm italic text-[#F1F5F9]">
                    &ldquo;{signal.evidenceQuote}&rdquo;
                  </blockquote>
                )}

                <p className="text-sm leading-relaxed text-[#94A3B8]">
                  {signal.explanation}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
