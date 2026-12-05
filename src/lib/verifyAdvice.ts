import type { ClaimedAuthority } from "./types";

const VERIFY_ADVICE_MAP: Record<ClaimedAuthority, string[]> = {
  police_cbi_govt: [
    "No Indian agency conducts 'digital arrest' over video call.",
    "Police never ask you to transfer money to 'verify' accounts.",
    "Visit or call your local police station yourself.",
  ],
  bank: [
    "Call the number printed on your card or passbook.",
    "Banks never ask for OTP, PIN or CVV.",
  ],
  courier: [
    "Check tracking only on the courier's official website or app.",
    "Customs do not call asking for fines by UPI.",
  ],
  employer_investment: [
    "Real jobs never charge registration fees.",
    "Guaranteed high returns are a warning sign.",
  ],
  relative: [
    "Call the person on their old, known number.",
    "Ask a question only they would know.",
  ],
  none: [
    "Check the sender using an official website or trusted number you already know.",
    "Never call back a phone number provided inside a suspicious message.",
  ],
  other: [
    "Verify independently using an official website or trusted number you already know.",
    "Never rely on links or contact numbers inside a suspicious message.",
  ],
};

/**
 * Returns static, vetted verification advice for the claimed authority.
 * Never returns AI-generated phone numbers.
 */
export function getVerifyAdvice(authority: ClaimedAuthority): string[] {
  return [...VERIFY_ADVICE_MAP[authority]];
}
