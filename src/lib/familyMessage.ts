import type { RiskLevel, SafePauseAnswers, ScamCategory, Signal } from "./types";

const CATEGORY_LABELS: Record<ScamCategory, string> = {
  digital_arrest: "digital arrest",
  fake_police_govt: "police or government impersonation",
  bank_kyc_otp: "bank or KYC",
  courier_parcel: "courier or customs",
  job_investment: "job or investment",
  relative_emergency: "family emergency",
  phishing_link: "suspicious link",
  other: "suspicious",
  none: "suspicious",
};

function getKeyAskPhrase(signals: Signal[]): string {
  const types = new Set(signals.map((s) => s.type));

  if (types.has("credential_request")) {
    return "share my OTP, PIN, or account details";
  }
  if (types.has("money_request")) {
    return "send or transfer money";
  }
  if (types.has("stay_on_call")) {
    return "stay on a phone or video call";
  }
  if (types.has("suspicious_link")) {
    return "open an unverified link";
  }
  if (types.has("secrecy_isolation")) {
    return "keep it secret from family";
  }
  if (types.has("threat")) {
    return "act urgently under threat";
  }
  return "act urgently";
}

/**
 * Generates a calm, plain-English alert message for WhatsApp sharing.
 * Never includes OTPs, account numbers, or raw scam message text.
 */
export function buildFamilyMessage(
  category: ScamCategory,
  signals: Signal[],
  riskLevel: RiskLevel,
  safePause: SafePauseAnswers
): string {
  const categoryLabel = CATEGORY_LABELS[category];
  const keyAsk = getKeyAskPhrase(signals);
  const statusNotes: string[] = [];

  if (safePause.onCallNow) {
    statusNotes.push("I was on a live call with them");
  }
  if (safePause.sentMoney) {
    statusNotes.push("money may have been sent");
  }
  if (safePause.sharedCredentials) {
    statusNotes.push("some account details may have been shared");
  }

  const suffix =
    statusNotes.length > 0 ? ` (${statusNotes.join("; ")})` : "";

  return `ScamShield alert: I received a suspicious ${categoryLabel} message or call asking me to ${keyAsk}. Risk: ${riskLevel}${suffix}. Please call me now before I do anything.`;
}

/** Builds a safe WhatsApp share link containing the encoded family alert text. */
export function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
