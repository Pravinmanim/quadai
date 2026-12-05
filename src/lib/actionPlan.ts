import type {
  ActionStep,
  ClaimedAuthority,
  RiskLevel,
  SafePauseAnswers,
} from "./types";
import { getVerifyAdvice } from "./verifyAdvice";

/**
 * Builds an ordered, personalised action plan (max 7 steps)
 * driven by SafePause answers, risk level, and claimed authority.
 */
export function buildActionPlan(
  safePause: SafePauseAnswers,
  riskLevel: RiskLevel,
  claimedAuthority: ClaimedAuthority
): ActionStep[] {
  const steps: Omit<ActionStep, "priority">[] = [];
  const verifyAdvice = getVerifyAdvice(claimedAuthority);

  if (safePause.onCallNow) {
    steps.push({
      title: "Hang up now",
      detail:
        "Real police, banks, and courts never arrest or collect money over a phone or video call. Disconnect immediately and do not follow the caller's instructions.",
      urgent: true,
    });
  }

  if (safePause.sentMoney) {
    steps.push({
      title: "Call 1930 right now",
      detail:
        "Call the National Cybercrime Helpline 1930 immediately, and call your bank using the number on your card or passbook to block the transaction. Reporting quickly gives the best chance; recovery is not guaranteed.",
      urgent: true,
      link: "tel:1930",
    });
  }

  if (safePause.sharedCredentials) {
    steps.push({
      title: "Secure your accounts",
      detail:
        "Call your bank via the official number on your card or passbook, block your card and UPI, change your passwords and PINs immediately, and do not share any more OTPs.",
      urgent: true,
    });
  }

  if (riskLevel === "LOW") {
    steps.push({
      title: "Verify independently",
      detail: verifyAdvice.join(" "),
      urgent: false,
    });
    steps.push({
      title: "Pause and check with family",
      detail:
        "If anything feels off, pause and check with a trusted family member or friend before taking action.",
      urgent: false,
    });
  } else {
    if (!safePause.sentMoney && !safePause.sharedCredentials) {
      steps.push({
        title: "Do not pay, share OTP/PIN, or click links",
        detail:
          "Pause right now. Do not transfer money, do not read out any OTP, PIN, or CVV, and do not open links or install apps.",
        urgent: riskLevel === "HIGH",
      });
    }

    steps.push({
      title: "Verify independently",
      detail: verifyAdvice.join(" "),
      urgent: false,
    });

    steps.push({
      title: "Tell someone you trust",
      detail:
        "Use Family Shield below to send a quick alert to a family member or trusted friend so you are not facing this alone.",
      urgent: false,
    });

    steps.push({
      title: "Report at cybercrime.gov.in",
      detail: safePause.sentMoney
        ? "File your complaint at cybercrime.gov.in and keep your 1930 helpline reference number handy."
        : "Report the suspicious number or message at cybercrime.gov.in (and call 1930 if any money was involved).",
      urgent: false,
      link: "https://cybercrime.gov.in/",
    });
  }

  return steps.slice(0, 7).map((step, index) => ({
    ...step,
    priority: index + 1,
  }));
}
