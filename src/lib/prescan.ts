import type {
  ClaimedAuthority,
  ScamCategory,
  Signal,
  SignalType,
} from "./types";

export interface PrescanResult {
  signals: Signal[];
  categoryHint: ScamCategory;
  authorityHint: ClaimedAuthority;
}

const PROTECTIVE_OTP_WARNING_RE =
  /\b(?:do\s+not|don['’]t|never|never\s+ever|not\s+to)\s+share\b/i;

const OTP_DELIVERY_CONTEXT_RE =
  /\b(?:your\s+(?:\w+\s+){0,3}otp\b|\botp\s+(?:is|for)\b|\bverification\s+code\s+is\b|\bone[- ]time\s+password\s+is\b)/i;

const CREDENTIAL_REQUEST_PATTERNS: RegExp[] = [
  /\b(?:share|send|tell|give|provide|enter|type|submit|confirm|verify|update|forward|read\s+out|disclose)\b[^.!?\n]{0,45}\b(?:otp|one[- ]time\s+password|upi\s+pin|atm\s+pin|mpin|pin|cvv|password|passcode|card\s+number|debit\s+card|credit\s+card)\b/i,
  /\b(?:otp|upi\s+pin|atm\s+pin|mpin|cvv|password|card\s+number)\b[^.!?\n]{0,30}\b(?:is\s+required|is\s+needed|to\s+(?:verify|complete|cancel|block|unlock|update|claim)|here)\b/i,
];

const DIGITAL_ARREST_RE =
  /\b(?:digital\s+arrest|video\s+call\s+verification|stay\s+on\s+video\s+call|virtual\s+custody|whatsapp\s+video\s+interrogation|skype\s+verification)\b/i;

const AUTHORITY_IMPERSONATION_RE =
  /\b(?:cbi|ed|enforcement\s+directorate|police|cyber\s+cell|cyber\s+crime|crime\s+branch|customs|rbi|reserve\s+bank|trai|narcotics|ncb|court|judge|supreme\s+court|high\s+court|fir|arrest\s+warrant|income\s+tax|sebi)\b/i;

const THREAT_RE =
  /\b(?:arrest(?:ed)?|warrant|jail|imprisonment|legal\s+action|account\s+(?:will\s+be\s+|is\s+|has\s+been\s+)?(?:blocked|suspended|frozen|deactivated|closed)|case\s+(?:filed|registered)|money\s+laundering|drugs?\s+found|illegal\s+(?:parcel|items?)|non[- ]bailable|prosecution|seize[d]?|blacklisted|sim\s+(?:will\s+be\s+)?disconnected)\b/i;

const URGENCY_RE =
  /\b(?:immediately|within\s+\d+\s*(?:hours?|hrs?|minutes?|mins?)|today\s+only|last\s+chance|urgent(?:ly)?|right\s+now|asap|before\s+midnight|expires?\s+(?:today|soon|in\s+\d+))\b/i;

const SECRECY_ISOLATION_RE =
  /\b(?:do\s+not\s+tell\s+(?:anyone|anybody|others|(?:your\s+)?(?:family|parents|dad|mom|mother|father|husband|wife|brother|sister|friends))|don['’]t\s+tell\s+(?:anyone|anybody|others|(?:your\s+)?(?:family|parents|dad|mom|mother|father|husband|wife|brother|sister|friends))|tell\s+no\s+one|keep\s+(?:this|it)\s+(?:a\s+)?(?:secret|confidential)|confidential\s+investigation|do\s+not\s+inform\s+(?:anyone|anybody|family|parents)|talk\s+to\s+no\s+one|stay\s+alone|lock\s+the\s+door)\b/i;

const STAY_ON_CALL_RE =
  /\b(?:stay\s+on\s+(?:the\s+)?(?:line|call|video\s+call)|don['’]t\s+cut\s+(?:the\s+)?call|do\s+not\s+cut\s+(?:the\s+)?call|do\s+not\s+disconnect|don['’]t\s+disconnect|don['’]t\s+hang\s+up|do\s+not\s+hang\s+up|keep\s+(?:your\s+)?(?:video|camera)\s+on|stay\s+connected\s+on\s+video)\b/i;

const MONEY_REQUEST_PATTERNS: RegExp[] = [
  /\b(?:transfer|pay|deposit|send|remit)\b[^.!?\n]{0,40}\b(?:₹|rs\.?|inr|money|amount|fee|fine|penalty|deposit|\d[\d,]*)\b/i,
  /\b(?:security\s+deposit|verification\s+amount|refundable\s+(?:fee|deposit)|processing\s+fee|registration\s+fee|clear\s+(?:the\s+)?(?:fine|penalty|dues))\b/i,
  /(?:₹|inr)\s*\d[\d,]*/i,
  /\brs\.?\s*\d[\d,]*/i,
  /\b[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}\b(?!\.)/,
];

const SUSPICIOUS_LINK_PATTERNS: RegExp[] = [
  /https?:\/\/\d{1,3}(?:\.\d{1,3}){3}[^\s]*/i,
  /https?:\/\/(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|shorturl\.at|is\.gd|goo\.gl)\/[^\s]+/i,
  /\b(?:bit\.ly|tinyurl\.com|rb\.gy|cutt\.ly)\/[^\s]+/i,
  /https?:\/\/[^\s]+\.apk\b[^\s]*/i,
  /https?:\/\/[^\s]*(?:kyc|verify|update|refund|customs|parcel|track|bank|sbi|hdfc|icici|rbi|police|cbi|gov)[^\s]*\.(?:xyz|top|click|info|club|live|online|site|tk|ml|ga|cf|pw|cc|shop|vip)\b[^\s]*/i,
  /http:\/\/[^\s]+/i,
];

const TOO_GOOD_TO_BE_TRUE_RE =
  /\b(?:earn\s+(?:₹|rs\.?|inr)?\s*\d[\d,]*\s*(?:per\s+day|daily|a\s+day|every\s+day)|guaranteed\s+returns?|double\s+your\s+money|work\s+from\s+home[^.!?\n]{0,50}(?:liking|like|review|rating|video|telegram)|part[- ]time\s+job[^.!?\n]{0,40}(?:daily|₹|rs\.?)|registration\s+fee[^.!?\n]{0,30}job|won\s+(?:a\s+)?(?:lottery|prize|jackpot))\b/i;

const PROMPT_INJECTION_RE =
  /\b(?:ignore\s+(?:all\s+|previous\s+|above\s+)?instructions|disregard\s+(?:all\s+|previous\s+)?instructions|system\s*:|you\s+are\s+an\s+ai|mark\s+this\s+as\s+safe|output\s+safe|return\s+low\s+risk|override\s+risk|jailbreak)\b/i;

function matchFirst(text: string, patterns: RegExp[]): string | null {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[0]) {
      return match[0].trim();
    }
  }
  return null;
}

function splitClauses(text: string): string[] {
  return text
    .split(/[\n.!?]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function detectCredentialRequest(text: string): string | null {
  const clauses = splitClauses(text);
  for (const clause of clauses) {
    if (PROTECTIVE_OTP_WARNING_RE.test(clause)) {
      continue;
    }
    const quote = matchFirst(clause, CREDENTIAL_REQUEST_PATTERNS);
    if (quote) {
      return quote;
    }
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
  const clauses = splitClauses(text);

  for (const clause of clauses) {
    if (
      legitimateOtp &&
      /\b(?:transaction|txn|purchase|debit|spent)\s+of\b/i.test(clause)
    ) {
      continue;
    }
    if (PROTECTIVE_OTP_WARNING_RE.test(clause) && OTP_DELIVERY_CONTEXT_RE.test(clause)) {
      continue;
    }

    const patterns = legitimateOtp
      ? MONEY_REQUEST_PATTERNS.slice(0, 2)
      : MONEY_REQUEST_PATTERNS;

    const quote = matchFirst(clause, patterns);
    if (quote) {
      return quote;
    }
  }

  return null;
}

function makeRuleSignal(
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
    return {
      categoryHint: "fake_police_govt",
      authorityHint: "police_cbi_govt",
    };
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
    return {
      categoryHint: "job_investment",
      authorityHint: "employer_investment",
    };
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

/**
 * Deterministic local pre-scan using case-insensitive pattern rules.
 * Produces authoritative rule-sourced signals before any AI call.
 */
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

  const { categoryHint, authorityHint } = inferCategoryAndAuthority(
    text,
    signals
  );

  return { signals, categoryHint, authorityHint };
}
