import { Type, type Schema } from "@google/genai";

export const GEMINI_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: [
    "scamCategory",
    "claimedAuthority",
    "signals",
    "summaryForUser",
    "uncertainty",
    "unreadableScreenshot",
  ],
  properties: {
    scamCategory: {
      type: Type.STRING,
      enum: [
        "digital_arrest",
        "fake_police_govt",
        "bank_kyc_otp",
        "courier_parcel",
        "job_investment",
        "relative_emergency",
        "phishing_link",
        "other",
        "none",
      ],
    },
    claimedAuthority: {
      type: Type.STRING,
      enum: [
        "police_cbi_govt",
        "bank",
        "courier",
        "employer_investment",
        "relative",
        "none",
        "other",
      ],
    },
    signals: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: [
          "type",
          "evidenceQuote",
          "source",
          "verified",
          "explanation",
        ],
        properties: {
          type: {
            type: Type.STRING,
            enum: [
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
            ],
          },
          evidenceQuote: { type: Type.STRING, nullable: true },
          source: { type: Type.STRING, enum: ["text", "screenshot"] },
          verified: { type: Type.BOOLEAN },
          explanation: { type: Type.STRING },
        },
      },
    },
    summaryForUser: { type: Type.STRING },
    uncertainty: { type: Type.STRING, enum: ["low", "medium", "high"] },
    unreadableScreenshot: { type: Type.BOOLEAN },
  },
};
