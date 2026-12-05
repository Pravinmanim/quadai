import { z } from "zod";
import { AppError } from "./errors";
import { MAX_IMAGE_COUNT, validateImageInput } from "./imageValidation";
import type { AiAnalysis, AnalyzeRequest } from "./types";

export const MAX_TEXT_LENGTH = 5000;
export const MIN_MEANINGFUL_TEXT_LENGTH = 10;

export const signalTypeSchema = z.enum([
  "authority_impersonation",
  "urgency",
  "threat",
  "secrecy_isolation",
  "money_request",
  "credential_request",
  "suspicious_link",
  "stay_on_call",
  "too_good_to_be_true",
  "prompt_injection_attempt",
]);

export const scamCategorySchema = z.enum([
  "digital_arrest",
  "fake_police_govt",
  "bank_kyc_otp",
  "courier_parcel",
  "job_investment",
  "relative_emergency",
  "phishing_link",
  "other",
  "none",
]);

export const claimedAuthoritySchema = z.enum([
  "police_cbi_govt",
  "bank",
  "courier",
  "employer_investment",
  "relative",
  "none",
  "other",
]);

export const safePauseSchema = z.object({
  onCallNow: z.boolean(),
  sharedCredentials: z.boolean(),
  sentMoney: z.boolean(),
});

export const imageInputSchema = z.object({
  mimeType: z.string(),
  dataBase64: z.string(),
});

export const analyzeRequestSchema = z.object({
  text: z.string().optional().default(""),
  images: z.array(imageInputSchema).optional().default([]),
  safePause: safePauseSchema,
});

export const aiSignalSchema = z.object({
  type: signalTypeSchema,
  evidenceQuote: z.string().nullable(),
  source: z.enum(["text", "screenshot"]),
  verified: z.boolean(),
  explanation: z.string().min(1).max(300),
});

export const aiAnalysisSchema: z.ZodType<AiAnalysis> = z.object({
  scamCategory: scamCategorySchema,
  claimedAuthority: claimedAuthoritySchema,
  signals: z.array(aiSignalSchema).max(20),
  summaryForUser: z.string().min(1).max(400),
  uncertainty: z.enum(["low", "medium", "high"]),
  unreadableScreenshot: z.boolean(),
});

/**
 * Validates and normalises a raw request payload into AnalyzeRequest.
 * Throws AppError with specific ErrorCode on any validation failure.
 */
export function validateAnalyzeRequest(raw: unknown): AnalyzeRequest {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new AppError("INVALID_JSON");
  }

  const obj = raw as Record<string, unknown>;

  // Check safePause explicitly first so missing/malformed safePause produces INVALID_SAFEPAUSE
  const safePauseCheck = safePauseSchema.safeParse(obj.safePause);
  if (!safePauseCheck.success) {
    throw new AppError("INVALID_SAFEPAUSE");
  }

  if (obj.text !== undefined && typeof obj.text !== "string") {
    throw new AppError("INVALID_JSON");
  }

  if (obj.images !== undefined && !Array.isArray(obj.images)) {
    throw new AppError("INVALID_JSON");
  }

  const trimmedText = (typeof obj.text === "string" ? obj.text : "").trim();
  const rawImages = Array.isArray(obj.images) ? obj.images : [];

  if (rawImages.length > MAX_IMAGE_COUNT) {
    throw new AppError("TOO_MANY_IMAGES");
  }

  if (trimmedText.length > MAX_TEXT_LENGTH) {
    throw new AppError("TEXT_TOO_LONG");
  }

  const meaningfulChars = trimmedText.replace(/\s+/g, "").length;

  if (rawImages.length === 0) {
    if (meaningfulChars === 0) {
      throw new AppError("EMPTY_INPUT");
    }
    if (meaningfulChars < MIN_MEANINGFUL_TEXT_LENGTH) {
      throw new AppError("TEXT_TOO_SHORT");
    }
  }

  const validatedImages: AnalyzeRequest["images"] = [];
  for (const item of rawImages) {
    const parsedImg = imageInputSchema.safeParse(item);
    if (!parsedImg.success) {
      throw new AppError("UNSUPPORTED_IMAGE");
    }
    validateImageInput(parsedImg.data);
    validatedImages.push({
      mimeType: parsedImg.data.mimeType as AnalyzeRequest["images"][number]["mimeType"],
      dataBase64: parsedImg.data.dataBase64.replace(/\s+/g, ""),
    });
  }

  return {
    text: trimmedText,
    images: validatedImages,
    safePause: safePauseCheck.data,
  };
}
