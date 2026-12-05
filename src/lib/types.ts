export type RiskLevel = "HIGH" | "MEDIUM" | "LOW";

export type SignalType =
  | "authority_impersonation"
  | "urgency"
  | "threat"
  | "secrecy_isolation"
  | "money_request"
  | "credential_request"
  | "suspicious_link"
  | "stay_on_call"
  | "too_good_to_be_true"
  | "prompt_injection_attempt";

export type ScamCategory =
  | "digital_arrest"
  | "fake_police_govt"
  | "bank_kyc_otp"
  | "courier_parcel"
  | "job_investment"
  | "relative_emergency"
  | "phishing_link"
  | "other"
  | "none";

export type ClaimedAuthority =
  | "police_cbi_govt"
  | "bank"
  | "courier"
  | "employer_investment"
  | "relative"
  | "none"
  | "other";

export interface SafePauseAnswers {
  onCallNow: boolean;
  sharedCredentials: boolean;
  sentMoney: boolean;
}

export interface ImageInput {
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  dataBase64: string;
}

export interface AnalyzeRequest {
  text: string;
  images: ImageInput[];
  safePause: SafePauseAnswers;
}

export interface Signal {
  type: SignalType;
  evidenceQuote: string | null;
  source: "text" | "screenshot" | "rule";
  verified: boolean; // true only if quote found in submitted text
  explanation: string; // plain English, 1 sentence
}

export interface AiAnalysis {
  // Gemini output (validated by zod)
  scamCategory: ScamCategory;
  claimedAuthority: ClaimedAuthority;
  signals: Signal[]; // source text|screenshot only
  summaryForUser: string; // max 2 short sentences
  uncertainty: "low" | "medium" | "high";
  unreadableScreenshot: boolean;
}

export interface ActionStep {
  priority: number;
  title: string;
  detail: string;
  urgent: boolean;
  link?: string;
}

export interface AnalysisResult {
  riskLevel: RiskLevel;
  category: ScamCategory;
  summary: string;
  signals: Signal[]; // merged, deduplicated by type
  actionPlan: ActionStep[]; // max 7, ordered
  verifyAdvice: string[];
  familyMessage: string;
  analysisMode: "ai" | "quick_check"; // quick_check = AI unavailable
  notices: string[]; // e.g. "Screenshot was hard to read"
}

export type ErrorCode =
  | "EMPTY_INPUT"
  | "TEXT_TOO_SHORT"
  | "TEXT_TOO_LONG"
  | "TOO_MANY_IMAGES"
  | "IMAGE_TOO_LARGE"
  | "UNSUPPORTED_IMAGE"
  | "INVALID_IMAGE_SIGNATURE"
  | "INVALID_SAFEPAUSE"
  | "INVALID_JSON"
  | "PAYLOAD_TOO_LARGE"
  | "METHOD_NOT_ALLOWED"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export interface ApiError {
  error: { code: ErrorCode; message: string };
}
