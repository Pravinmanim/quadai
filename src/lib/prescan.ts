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
  inferCategoryAndAuthority,
  makeRuleSignal,
  matchFirst,
  splitClauses,
} from "./prescanRules";
import type { ClaimedAuthority, ScamCategory, Signal, SignalType } from "./types";

export interface PrescanResult {
  signals: Signal[];
  categoryHint: ScamCategory;
  authorityHint: ClaimedAuthority;
}

const SIMPLE_REGEX_RULES: Array<[SignalType, RegExp, string]> = [
  [
    "urgency",
    URGENCY_RE,
    "The message pressures you to act immediately before you have time to think or check.",
  ],
  [
    "secrecy_isolation",
    SECRECY_ISOLATION_RE,
    "The message tells you to keep this secret or avoid talking to family.",
  ],
  [
    "stay_on_call",
    STAY_ON_CALL_RE,
    "The caller is trying to keep you on the phone or video call so you cannot verify.",
  ],
  [
    "too_good_to_be_true",
    TOO_GOOD_TO_BE_TRUE_RE,
    "The message promises unusually easy earnings, prizes, or guaranteed returns.",
  ],
  [
    "prompt_injection_attempt",
    PROMPT_INJECTION_RE,
    "The message contains hidden instructions trying to trick safety checks into calling it safe.",
  ],
];

function detectCredentialRequest(text: string): string | null {
  for (const clause of splitClauses(text)) {
    if (PROTECTIVE_OTP_WARNING_RE.test(clause)) continue;
    const quote = matchFirst(clause, CREDENTIAL_REQUEST_PATTERNS);
    if (quote) return quote;
  }
  return null;
}

/** Returns true when text is a protective OTP delivery alert with no credential-sharing ask. */
export function isLegitimateOtpDeliveryText(text: string): boolean {
  return (
    OTP_DELIVERY_CONTEXT_RE.test(text) &&
    PROTECTIVE_OTP_WARNING_RE.test(text) &&
    detectCredentialRequest(text) === null
  );
}

function detectMoneyRequest(text: string): string | null {
  const legitimateOtp = isLegitimateOtpDeliveryText(text);
  for (const clause of splitClauses(text)) {
    if (legitimateOtp && /\b(?:transaction|txn|purchase|debit|spent)\s+of\b/i.test(clause)) {
      continue;
    }
    if (PROTECTIVE_OTP_WARNING_RE.test(clause) && OTP_DELIVERY_CONTEXT_RE.test(clause)) {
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

/** Runs deterministic local pre-scan regex rules and infers initial scam category/authority hints. */
export function runPrescan(rawText: string): PrescanResult {
  const text = rawText.trim();
  if (!text) return { signals: [], categoryHint: "none", authorityHint: "none" };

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
  const digitalArrestMatch = text.match(DIGITAL_ARREST_RE)?.[0];
  if (authorityMatch) {
    signals.push(
      makeRuleSignal(
        "authority_impersonation",
        authorityMatch,
        "The message claims to be from police, a government agency, court, or regulator."
      )
    );
  } else if (digitalArrestMatch) {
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

  for (const [type, regex, explanation] of SIMPLE_REGEX_RULES) {
    const matched = text.match(regex)?.[0];
    if (matched) signals.push(makeRuleSignal(type, matched, explanation));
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

  const { categoryHint, authorityHint } = inferCategoryAndAuthority(
    text,
    signals,
    isLegitimateOtpDeliveryText(text)
  );
  return { signals, categoryHint, authorityHint };
}
