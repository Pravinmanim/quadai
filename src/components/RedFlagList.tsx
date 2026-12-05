import { getSignalSourceLabel } from "@/lib/evidence";
import type { Signal, SignalType } from "@/lib/types";

interface RedFlagListProps {
  signals: Signal[];
}

const SIGNAL_TITLES: Record<SignalType, string> = {
  authority_impersonation: "Fake or claimed official authority",
  urgency: "Rushing you to act immediately",
  threat: "Threat of arrest, fine, or account block",
  secrecy_isolation: "Telling you to hide this from family",
  money_request: "Asking for money, fee, or transfer",
  credential_request: "Asking for OTP, PIN, password, or card",
  suspicious_link: "Suspicious or unverified web link",
  stay_on_call: "Keeping you trapped on the call",
  too_good_to_be_true: "Unrealistic money or job promise",
  prompt_injection_attempt: "Hidden attempt to trick safety checks",
};

export function RedFlagList({ signals }: RedFlagListProps) {
  return (
    <section aria-labelledby="red-flags-heading" className="space-y-3">
      <h3 id="red-flags-heading" className="text-xl font-bold text-slate-50">
        Why we think this
      </h3>

      {signals.length === 0 ? (
        <p className="rounded-xl border border-slate-700 bg-slate-950 p-4 text-base text-slate-200">
          No classic scam patterns were detected in the text provided. Always
          verify independently if anything still feels unusual.
        </p>
      ) : (
        <ul className="space-y-3">
          {signals.map((signal) => {
            const sourceLabel = getSignalSourceLabel(signal);
            return (
              <li
                key={signal.type}
                className="rounded-xl border border-slate-700 bg-slate-950 p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-base font-bold text-slate-100">
                    {SIGNAL_TITLES[signal.type]}
                  </p>
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
                      signal.source === "screenshot"
                        ? "border-amber-400/60 bg-amber-950 text-amber-200"
                        : "border-sky-400/60 bg-sky-950 text-sky-200"
                    }`}
                  >
                    {sourceLabel}
                  </span>
                </div>

                {signal.evidenceQuote && (
                  <p className="rounded border-l-4 border-slate-500 bg-slate-900 px-3 py-2 text-sm text-slate-200">
                    &ldquo;{signal.evidenceQuote}&rdquo;
                  </p>
                )}

                <p className="text-sm leading-relaxed text-slate-300">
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
