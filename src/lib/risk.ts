import type {
  RiskLevel,
  SafePauseAnswers,
  ScamCategory,
  Signal,
  SignalType,
} from "./types";

const SINGLE_MEDIUM_SIGNALS = new Set<SignalType>([
  "money_request",
  "authority_impersonation",
  "suspicious_link",
  "threat",
  "too_good_to_be_true",
]);

const RISK_RANK: Record<RiskLevel, number> = {
  LOW: 0,
  MEDIUM: 1,
  HIGH: 2,
};

export const LOW_RISK_MESSAGE =
  "No strong warning signs found. Still verify independently before acting.";

/**
 * Deterministic, authoritative risk computation.
 * Prompt-injection text or AI output can never lower risk below prescan's level.
 */
export function computeRisk(
  signals: Signal[],
  category: ScamCategory,
  safePause: SafePauseAnswers,
  prescanFloor?: RiskLevel
): RiskLevel {
  const types = new Set<SignalType>(signals.map((s) => s.type));
  let computed: RiskLevel = "LOW";

  const isHigh =
    types.has("credential_request") ||
    (types.has("money_request") &&
      (types.has("threat") ||
        types.has("urgency") ||
        types.has("authority_impersonation") ||
        types.has("secrecy_isolation"))) ||
    category === "digital_arrest" ||
    (types.has("authority_impersonation") &&
      (types.has("stay_on_call") || types.has("secrecy_isolation"))) ||
    ((safePause.sentMoney || safePause.sharedCredentials) && types.size >= 1);

  if (isHigh) {
    computed = "HIGH";
  } else {
    const hasSingleMedium = Array.from(types).some((t) =>
      SINGLE_MEDIUM_SIGNALS.has(t)
    );
    const isMedium =
      types.size >= 2 ||
      (types.size === 1 && hasSingleMedium) ||
      types.has("prompt_injection_attempt") ||
      (safePause.onCallNow && types.size >= 1);

    if (isMedium) {
      computed = "MEDIUM";
    }
  }

  if (prescanFloor && RISK_RANK[prescanFloor] > RISK_RANK[computed]) {
    return prescanFloor;
  }

  return computed;
}
