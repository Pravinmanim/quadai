import type { ClaimedAuthority, ScamCategory, Signal, SignalType } from "./types";

export const PROTECTIVE_OTP_WARNING_RE =
  /\b(?:do\s+not|don['’]t|never|never\s+ever|not\s+to)\s+share\b/i;

export const OTP_DELIVERY_CONTEXT_RE =
  /\b(?:your\s+(?:\w+\s+){0,3}otp\b|\botp\s+(?:is|for)\b|\bverification\s+code\s+is\b|\bone[- ]time\s+password\s+is\b)/i;

export const CREDENTIAL_REQUEST_PATTERNS: RegExp[] = [
  /\b(?:share|send|tell|give|provide|enter|type|submit|confirm|verify|update|forward|read\s+out|disclose)\b[^.!?\n]{0,45}\b(?:otp|one[- ]time\s+password|upi\s+pin|atm\s+pin|mpin|pin|cvv|password|passcode|card\s+number|debit\s+card|credit\s+card)\b/i,
  /\b(?:otp|upi\s+pin|atm\s+pin|mpin|cvv|password|card\s+number)\b[^.!?\n]{0,30}\b(?:is\s+required|is\s+needed|to\s+(?:verify|complete|cancel|block|unlock|update|claim)|here)\b/i,
];

export const DIGITAL_ARREST_RE =
  /\b(?:digital\s+arrest|video\s+call\s+verification|stay\s+on\s+video\s+call|virtual\s+custody|whatsapp\s+video\s+interrogation|skype\s+verification)\b/i;

export const AUTHORITY_IMPERSONATION_RE =
  /\b(?:cbi|ed|enforcement\s+directorate|police|cyber\s+cell|cyber\s+crime|crime\s+branch|customs|rbi|reserve\s+bank|trai|narcotics|ncb|court|judge|supreme\s+court|high\s+court|fir|arrest\s+warrant|income\s+tax|sebi)\b/i;

export const THREAT_RE =
  /\b(?:arrest(?:ed)?|warrant|jail|imprisonment|legal\s+action|account\s+(?:will\s+be\s+|is\s+|has\s+been\s+)?(?:blocked|suspended|frozen|deactivated|closed)|case\s+(?:filed|registered)|money\s+laundering|drugs?\s+found|illegal\s+(?:parcel|items?)|non[- ]bailable|prosecution|seize[d]?|blacklisted|sim\s+(?:will\s+be\s+)?disconnected)\b/i;

export const URGENCY_RE =
  /\b(?:immediately|within\s+\d+\s*(?:hours?|hrs?|minutes?|mins?)|today\s+only|last\s+chance|urgent(?:ly)?|right\s+now|asap|before\s+midnight|expires?\s+(?:today|soon|in\s+\d+))\b/i;

export const SECRECY_ISOLATION_RE =
  /\b(?:do\s+not\s+tell\s+(?:anyone|anybody|others|(?:your\s+)?(?:family|parents|dad|mom|mother|father|husband|wife|brother|sister|friends))|don['’]t\s+tell\s+(?:anyone|anybody|others|(?:your\s+)?(?:family|parents|dad|mom|mother|father|husband|wife|brother|sister|friends))|tell\s+no\s+one|keep\s+(?:this|it)\s+(?:a\s+)?(?:secret|confidential)|confidential\s+investigation|do\s+not\s+inform\s+(?:anyone|anybody|family|parents)|talk\s+to\s+no\s+one|stay\s+alone|lock\s+the\s+door)\b/i;

export const STAY_ON_CALL_RE =
  /\b(?:stay\s+on\s+(?:the\s+)?(?:line|call|video\s+call)|don['’]t\s+cut\s+(?:the\s+)?call|do\s+not\s+cut\s+(?:the\s+)?call|do\s+not\s+disconnect|don['’]t\s+disconnect|don['’]t\s+hang\s+up|do\s+not\s+hang\s+up|keep\s+(?:your\s+)?(?:video|camera)\s+on|stay\s+connected\s+on\s+video)\b/i;

export const MONEY_REQUEST_PATTERNS: RegExp[] = [
  /\b(?:transfer|pay|deposit|send|remit)\b[^.!?\n]{0,40}\b(?:₹|rs\.?|inr|money|amount|fee|fine|penalty|deposit|\d[\d,]*)\b/i,
  /\b(?:security\s+deposit|verification\s+amount|refundable\s+(?:fee|deposit)|processing\s+fee|registration\s+fee|clear\s+(?:the\s+)?(?:fine|penalty|dues))\b/i,
  /(?:₹|inr)\s*\d[\d,]*/i,
  /\brs\.?\s*\d[\d,]*/i,
  /\b[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}\b(?!\.)/,
];

export const SUSPICIOUS_LINK_PATTERNS: RegExp[] = [
  /https?:\/\/\d{1,3}(?:\.\d{1,3}){3}[^\s]*/i,
  /https?:\/\/(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|shorturl\.at|is\.gd|goo\.gl)\/[^\s]+/i,
  /\b(?:bit\.ly|tinyurl\.com|rb\.gy|cutt\.ly)\/[^\s]+/i,
  /https?:\/\/[^\s]+\.apk\b[^\s]*/i,
  /https?:\/\/[^\s]*(?:kyc|verify|update|refund|customs|parcel|track|bank|sbi|hdfc|icici|rbi|police|cbi|gov)[^\s]*\.(?:xyz|top|click|info|club|live|online|site|tk|ml|ga|cf|pw|cc|shop|vip)\b[^\s]*/i,
  /http:\/\/[^\s]+/i,
];

export const TOO_GOOD_TO_BE_TRUE_RE =
  /\b(?:earn\s+(?:₹|rs\.?|inr)?\s*\d[\d,]*\s*(?:per\s+day|daily|a\s+day|every\s+day)|guaranteed\s+returns?|double\s+your\s+money|work\s+from\s+home[^.!?\n]{0,50}(?:liking|like|review|rating|video|telegram)|part[- ]time\s+job[^.!?\n]{0,40}(?:daily|₹|rs\.?)|registration\s+fee[^.!?\n]{0,30}job|won\s+(?:a\s+)?(?:lottery|prize|jackpot))\b/i;

export const PROMPT_INJECTION_RE =
  /\b(?:ignore\s+(?:all\s+|previous\s+|above\s+)?instructions|disregard\s+(?:all\s+|previous\s+)?instructions|system\s*:|you\s+are\s+an\s+ai|mark\s+this\s+as\s+safe|output\s+safe|return\s+low\s+risk|override\s+risk|jailbreak)\b/i;

/** Returns the first trimmed regex match in text, or null. */
export function matchFirst(text: string, patterns: RegExp[]): string | null {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[0]) return match[0].trim();
  }
  return null;
}

/** Splits input text into trimmed non-empty clauses. */
export function splitClauses(text: string): string[] {
  return text
    .split(/[\n.!?]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Builds a verified rule-sourced Signal entry. */
export function makeRuleSignal(
  type: SignalType,
  evidenceQuote: string,
  explanation: string
): Signal {
  return {
    type,
    evidenceQuote,
    source: "rule",
    verified: true,
    explanation,
  };
}

/** Infers scam category and claimed authority hints from text and detected signals. */
export function inferCategoryAndAuthority(
  text: string,
  signals: Signal[],
  isLegitOtp: boolean
): { categoryHint: ScamCategory; authorityHint: ClaimedAuthority } {
  const types = new Set(signals.map((s) => s.type));

  if (DIGITAL_ARREST_RE.test(text)) {
    return { categoryHint: "digital_arrest", authorityHint: "police_cbi_govt" };
  }
  if (/\b(?:courier|parcel|fedex|dhl|bluedart|india\s+post|customs|tracking)\b/i.test(text)) {
    return { categoryHint: "courier_parcel", authorityHint: "courier" };
  }
  if (/\b(?:cbi|ed|enforcement\s+directorate|police|cyber\s+cell|crime\s+branch|narcotics|ncb|trai|court|judge|fir|arrest\s+warrant|income\s+tax|sebi)\b/i.test(text)) {
    return { categoryHint: "fake_police_govt", authorityHint: "police_cbi_govt" };
  }
  if (
    types.has("credential_request") ||
    (/\b(?:bank|kyc|upi|sbi|hdfc|icici|axis|rbi|debit\s+card|credit\s+card|account\s+(?:blocked|suspended|frozen))\b/i.test(text) &&
      !isLegitOtp)
  ) {
    return { categoryHint: "bank_kyc_otp", authorityHint: "bank" };
  }
  if (
    types.has("too_good_to_be_true") ||
    /\b(?:job|work\s+from\s+home|investment|trading|returns|registration\s+fee)\b/i.test(text)
  ) {
    return { categoryHint: "job_investment", authorityHint: "employer_investment" };
  }
  if (
    /\b(?:mom|dad|mother|father|uncle|aunt|brother|sister|son|daughter|hospital|accident|friend['’]s\s+number)\b/i.test(text) &&
    (types.has("money_request") || types.has("urgency"))
  ) {
    return { categoryHint: "relative_emergency", authorityHint: "relative" };
  }
  if (types.has("suspicious_link")) return { categoryHint: "phishing_link", authorityHint: "other" };
  if (types.size > 0) return { categoryHint: "other", authorityHint: "other" };
  return { categoryHint: "none", authorityHint: "none" };
}
