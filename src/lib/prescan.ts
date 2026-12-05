import {
  AUTHORITY_IMPERSONATION_RE,
  CREDENTIAL_REQUEST_PATTERNS,
  DIGITAL_ARREST_RE,
  MONEY_REQUEST_PATTERNS,
  OTP_DELIVERY_CONTEXT_RE,
  PROMPT_INJECTION_RE,
  PROTECTIVE_OTP_WARNING_RE,
  SECRECY_ISOLATION_RE,
  STAY_ON_CALL_RE,
  SUSPICIOUS_LINK_PATTERNS,
  THREAT_RE,
  TOO_GOOD_TO_BE_TRUE_RE,
  URGENCY_RE,
  makeRuleSignal,
  matchFirst,
  splitClauses,
} from "./prescanRules";
import type { ClaimedAuthority, ScamCategory, Signal } from "./types";

export interface PrescanResult {
  signals: Signal[];
  categoryHint: ScamCategory;
  authorityHint: ClaimedAuthority;
}

function detectCredentialRequest(text: string): string | null {
  for (const clause of splitClauses(text)) {
    if (PROTECTIVE_OTP_WARNING_RE.test(clause)) continue;
    const quote = matchFirst(clause, CREDENTIAL_REQUEST_PATTERNS);
    if (quote) return quote;
  }
  return null;
}

function isLegitimateOtpDeliveryText(text: string): boolean {
  return (
    OTP_DELIVERY_CONTEXT_RE.test(text) &&
    PROTECTIVE_OTP_WARNING_RE.test(text) &&
    detectCredentialRequest(text) === null
  );
}

function detectMoneyRequest(text: string): string | null {
  const legitimateOtp = isLegitimateOtpDeliveryText(text);
  for (const clause of splitClauses(text)) {
    if (
      legitimateOtp &&
      /\b(?:transaction|txn|purchase|debit|spent)\s+of\b/i.test(clause)
    ) {
      continue;
    }
    if (
      PROTECTIVE_OTP_WARNING_RE.test(clause) &&
      OTP_DELIVERY_CONTEXT_RE.test(clause)
    ) {
      continue;
    }
    const patterns = legitimateOtp
      ? MONEY_REQUEST_PATTERNS.slice(0, 2)
      : MONEY_REQUEST_PATTERNS;
    const quote = matchFirst(clause, patterns);
    if (quote) return quote;
  }
  return null;
}

function inferCategoryAndAuthority(
  text: string,
  signals: Signal[]
): { categoryHint: ScamCategory; authorityHint: ClaimedAuthority } {
  const types = new Set(signals.map((s) => s.type));

  if (DIGITAL_ARREST_RE.test(text)) {
    return { categoryHint: "digital_arrest", authorityHint: "police_cbi_govt" };
  }
  if (
    /\b(?:courier|parcel|fedex|dhl|bluedart|india\s+post|customs|tracking)\b/i.test(
      text
    )
  ) {
    return { categoryHint: "courier_parcel", authorityHint: "courier" };
  }
  if (
    /\b(?:cbi|ed|enforcement\s+directorate|police|cyber\s+cell|crime\s+branch|narcotics|ncb|trai|court|judge|fir|arrest\s+warrant|income\s+tax|sebi)\b/i.test(
      text
    )
  ) {
    return { categoryHint: "fake_police_govt", authorityHint: "police_cbi_govt" };
  }
  if (
    types.has("credential_request") ||
    (/\b(?:bank|kyc|upi|sbi|hdfc|icici|axis|rbi|debit\s+card|credit\s+card|account\s+(?:blocked|suspended|frozen))\b/i.test(
      text
    ) &&
      !isLegitimateOtpDeliveryText(text))
  ) {
    return { categoryHint: "bank_kyc_otp", authorityHint: "bank" };
  }
  if (
    types.has("too_good_to_be_true") ||
    /\b(?:job|work\s+from\s+home|investment|trading|returns|registration\s+fee)\b/i.test(
      text
    )
  ) {
    return { categoryHint: "job_investment", authorityHint: "employer_investment" };
  }
  if (
    /\b(?:mom|dad|mother|father|uncle|aunt|brother|sister|son|daughter|hospital|accident|friend['’]s\s+number)\b/i.test(
      text
    ) &&
    (types.has("money_request") || types.has("urgency"))
  ) {
    return { categoryHint: "relative_emergency", authorityHint: "relative" };
  }
  if (types.has("suspicious_link")) {
    return { categoryHint: "phishing_link", authorityHint: "other" };
  }
  if (types.size > 0) {
    return { categoryHint: "other", authorityHint: "other" };
  }
  return { categoryHint: "none", authorityHint: "none" };
}

/** Runs deterministic local pre-scan regex rules and infers initial scam category/authority hints. */
export function runPrescan(rawText: string): PrescanResult {
  const text = rawText.trim();
  if (!text) {
    return { signals: [], categoryHint: "none", authorityHint: "none" };
  }

  const signals: Signal[] = [];
  const credentialQuote = detectCredentialRequest(text);
  if (credentialQuote) {
    signals.push(
      makeRuleSignal(
        "credential_request",
        credentialQuote,
        "The message asks you to share or enter sensitive codes like an OTP, PIN, or card details."
      )
    );
  }

  const authorityMatch = text.match(AUTHORITY_IMPERSONATION_RE)?.[0];
  if (authorityMatch) {
    signals.push(
      makeRuleSignal(
        "authority_impersonation",
        authorityMatch,
        "The message claims to be from police, a government agency, court, or regulator."
      )
    );
  }

  const digitalArrestMatch = text.match(DIGITAL_ARREST_RE)?.[0];
  if (digitalArrestMatch && !authorityMatch) {
    signals.push(
      makeRuleSignal(
        "authority_impersonation",
        digitalArrestMatch,
        "The message uses 'digital arrest' or video-interrogation language used in impersonation scams."
      )
    );
  }

  const threatMatch = text.match(THREAT_RE)?.[0];
  if (threatMatch) {
    signals.push(
      makeRuleSignal(
        "threat",
        threatMatch,
        "The message threatens arrest, legal action, or an account freeze to create panic."
      )
    );
  } else if (digitalArrestMatch) {
    signals.push(
      makeRuleSignal(
        "threat",
        digitalArrestMatch,
        "The message threatens 'digital arrest', which does not exist under Indian law."
      )
    );
  }

  const urgencyMatch = text.match(URGENCY_RE)?.[0];
  if (urgencyMatch) {
    signals.push(
      makeRuleSignal(
        "urgency",
        urgencyMatch,
        "The message pressures you to act immediately before you have time to think or check."
      )
    );
  }

  const secrecyMatch = text.match(SECRECY_ISOLATION_RE)?.[0];
  if (secrecyMatch) {
    signals.push(
      makeRuleSignal(
        "secrecy_isolation",
        secrecyMatch,
        "The message tells you to keep this secret or avoid talking to family."
      )
    );
  }

  const stayOnCallMatch = text.match(STAY_ON_CALL_RE)?.[0];
  if (stayOnCallMatch) {
    signals.push(
      makeRuleSignal(
        "stay_on_call",
        stayOnCallMatch,
        "The caller is trying to keep you on the phone or video call so you cannot verify."
      )
    );
  }

  const moneyQuote = detectMoneyRequest(text);
  if (moneyQuote) {
    signals.push(
      makeRuleSignal(
        "money_request",
        moneyQuote,
        "The message asks for a money transfer, deposit, fine, or payment."
      )
    );
  }

  const linkQuote = matchFirst(text, SUSPICIOUS_LINK_PATTERNS);
  if (linkQuote) {
    signals.push(
      makeRuleSignal(
        "suspicious_link",
        linkQuote,
        "The message contains an unverified or shortened link that could steal your data."
      )
    );
  }

  const tooGoodMatch = text.match(TOO_GOOD_TO_BE_TRUE_RE)?.[0];
  if (tooGoodMatch) {
    signals.push(
      makeRuleSignal(
        "too_good_to_be_true",
        tooGoodMatch,
        "The message promises unusually easy earnings, prizes, or guaranteed returns."
      )
    );
  }

  const injectionMatch = text.match(PROMPT_INJECTION_RE)?.[0];
  if (injectionMatch) {
    signals.push(
      makeRuleSignal(
        "prompt_injection_attempt",
        injectionMatch,
        "The message contains hidden instructions trying to trick safety checks into calling it safe."
      )
    );
  }

  const { categoryHint, authorityHint } = inferCategoryAndAuthority(text, signals);
  return { signals, categoryHint, authorityHint };
}
