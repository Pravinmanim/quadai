import { GoogleGenAI, Type, type Part, type Schema } from "@google/genai";
import { aiAnalysisSchema } from "../schema";
import type { AiAnalysis, ImageInput } from "../types";
import { buildGeminiUserPrompt, GEMINI_SYSTEM_INSTRUCTION } from "./prompt";

export const AI_TIMEOUT_MS = 15_000;
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

export class AiUnavailableError extends Error {
  constructor(message: string = "AI analysis unavailable") {
    super(message);
    this.name = "AiUnavailableError";
  }
}

export interface AiAnalyzer {
  analyze(input: { text: string; images: ImageInput[] }): Promise<AiAnalysis>;
}

const GEMINI_RESPONSE_SCHEMA: Schema = {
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
        required: ["type", "evidenceQuote", "source", "verified", "explanation"],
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
          evidenceQuote: {
            type: Type.STRING,
            nullable: true,
          },
          source: {
            type: Type.STRING,
            enum: ["text", "screenshot"],
          },
          verified: {
            type: Type.BOOLEAN,
          },
          explanation: {
            type: Type.STRING,
          },
        },
      },
    },
    summaryForUser: {
      type: Type.STRING,
    },
    uncertainty: {
      type: Type.STRING,
      enum: ["low", "medium", "high"],
    },
    unreadableScreenshot: {
      type: Type.BOOLEAN,
    },
  },
};

export function createGeminiAnalyzer(): AiAnalyzer {
  return {
    async analyze({ text, images }) {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        throw new AiUnavailableError("GEMINI_API_KEY is not configured");
      }

      const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
      const ai = new GoogleGenAI({ apiKey });

      const parts: Part[] = [
        { text: buildGeminiUserPrompt(text, images.length) },
        ...images.map((img) => ({
          inlineData: {
            mimeType: img.mimeType,
            data: img.dataBase64,
          },
        })),
      ];

      const controller = new AbortController();
      let timeoutId: ReturnType<typeof setTimeout> | undefined;

      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          controller.abort();
          reject(new AiUnavailableError("Gemini request timed out"));
        }, AI_TIMEOUT_MS);
      });

      try {
        const response = await Promise.race([
          ai.models.generateContent({
            model,
            contents: [{ role: "user", parts }],
            config: {
              systemInstruction: GEMINI_SYSTEM_INSTRUCTION,
              temperature: 0.2,
              responseMimeType: "application/json",
              responseSchema: GEMINI_RESPONSE_SCHEMA,
              abortSignal: controller.signal,
            },
          }),
          timeoutPromise,
        ]);

        const rawText = response.text?.trim();
        if (!rawText) {
          throw new AiUnavailableError("Empty response from Gemini");
        }

        let parsedJson: unknown;
        try {
          parsedJson = JSON.parse(rawText);
        } catch {
          throw new AiUnavailableError("Invalid JSON returned by Gemini");
        }

        const validated = aiAnalysisSchema.safeParse(parsedJson);
        if (!validated.success) {
          throw new AiUnavailableError("Gemini JSON failed schema validation");
        }

        return validated.data;
      } catch (error) {
        if (error instanceof AiUnavailableError) {
          throw error;
        }
        throw new AiUnavailableError("Gemini service unavailable");
      } finally {
        if (timeoutId !== undefined) {
          clearTimeout(timeoutId);
        }
      }
    },
  };
}

let defaultAnalyzer: AiAnalyzer = createGeminiAnalyzer();

export function getDefaultAiAnalyzer(): AiAnalyzer {
  return defaultAnalyzer;
}

/**
 * Allows swapping or resetting the AI analyzer (e.g., in unit tests).
 */
export function setAiAnalyzerForTesting(analyzer: AiAnalyzer | null): void {
  defaultAnalyzer = analyzer ?? createGeminiAnalyzer();
}
