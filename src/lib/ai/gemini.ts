import { GoogleGenAI, type GenerateContentResponse, type Part } from "@google/genai";
import { aiAnalysisSchema } from "../schema";
import type { AiAnalysis, ImageInput } from "../types";
import { buildGeminiUserPrompt, GEMINI_SYSTEM_INSTRUCTION } from "./prompt";
import { GEMINI_RESPONSE_SCHEMA } from "./schema";

export const AI_TIMEOUT_MS = 15_000;
export const AI_TOTAL_BUDGET_MS = 20_000;
export const AI_MAX_OUTPUT_TOKENS = 1024;
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

let singletonClient: GoogleGenAI | null = null;
let singletonApiKey: string | null = null;

/** Error thrown when Gemini analysis fails or is unavailable. */
export class AiUnavailableError extends Error {
  constructor(message: string = "AI analysis unavailable") {
    super(message);
    this.name = "AiUnavailableError";
  }
}

export interface AiAnalyzer {
  analyze(input: { text: string; images: ImageInput[] }): Promise<AiAnalysis>;
}

export interface GeminiAnalyzerDeps {
  generateContent?: (params: {
    model: string;
    parts: Part[];
    signal: AbortSignal;
  }) => Promise<{ text?: string }>;
  sleep?: (ms: number) => Promise<void>;
  jitterMs?: () => number;
  now?: () => number;
}

function getSingletonClient(apiKey: string): GoogleGenAI {
  if (!singletonClient || singletonApiKey !== apiKey) {
    singletonClient = new GoogleGenAI({ apiKey });
    singletonApiKey = apiKey;
  }
  return singletonClient;
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function defaultJitterMs(): number {
  return 800 + Math.floor(Math.random() * 401);
}

function isRetryableError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if (error instanceof AiUnavailableError) return false;
  if (error.name === "AbortError") return false;

  const status = (error as { status?: number; statusCode?: number }).status ??
    (error as { statusCode?: number }).statusCode;
  if (status === 429 || status === 503) return true;
  if (typeof status === "number" && status >= 400 && status < 500) return false;

  const msg = error.message.toLowerCase();
  if (/\b(400|401|403|404)\b|invalid_argument|permission_denied/.test(msg)) {
    return false;
  }
  return /\b(429|503)\b|resource_exhausted|unavailable|fetch failed|econnreset|etimedout|enotfound|eai_again|network/.test(
    msg
  );
}

async function runAttemptWithTimeout(
  generate: () => Promise<{ text?: string }>,
  controller: AbortController,
  timeoutMs: number
): Promise<AiAnalysis> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      controller.abort();
      reject(new AiUnavailableError("Gemini request timed out"));
    }, timeoutMs);
  });

  try {
    const response = await Promise.race([generate(), timeoutPromise]);
    const rawText = response.text?.trim();
    if (!rawText) throw new AiUnavailableError("Empty response from Gemini");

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
  } finally {
    if (timeoutId !== undefined) clearTimeout(timeoutId);
  }
}

/** Creates an AiAnalyzer backed by the singleton Gemini SDK client with 1 retry on transient failures. */
export function createGeminiAnalyzer(deps?: GeminiAnalyzerDeps): AiAnalyzer {
  const sleep = deps?.sleep ?? defaultSleep;
  const jitterMs = deps?.jitterMs ?? defaultJitterMs;
  const now = deps?.now ?? Date.now;

  return {
    async analyze({ text, images }) {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        throw new AiUnavailableError("GEMINI_API_KEY is not configured");
      }

      const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
      const parts: Part[] = [
        { text: buildGeminiUserPrompt(text, images.length) },
        ...images.map((img) => ({
          inlineData: { mimeType: img.mimeType, data: img.dataBase64 },
        })),
      ];

      const callSdk =
        deps?.generateContent ??
        (async ({ signal }): Promise<GenerateContentResponse> => {
          const client = getSingletonClient(apiKey);
          return client.models.generateContent({
            model,
            contents: [{ role: "user", parts }],
            config: {
              systemInstruction: GEMINI_SYSTEM_INSTRUCTION,
              temperature: 0.2,
              maxOutputTokens: AI_MAX_OUTPUT_TOKENS,
              thinkingConfig: { thinkingBudget: 0 },
              responseMimeType: "application/json",
              responseSchema: GEMINI_RESPONSE_SCHEMA,
              abortSignal: signal,
            },
          });
        });

      const startedAt = now();
      for (let attempt = 0; attempt < 2; attempt++) {
        const remainingBudget = AI_TOTAL_BUDGET_MS - (now() - startedAt);
        if (remainingBudget <= 1000) break;

        const controller = new AbortController();
        const attemptTimeout = Math.min(AI_TIMEOUT_MS, remainingBudget);
        try {
          return await runAttemptWithTimeout(
            () => callSdk({ model, parts, signal: controller.signal }),
            controller,
            attemptTimeout
          );
        } catch (error) {
          if (attempt === 0 && isRetryableError(error)) {
            const delay = jitterMs();
            if (now() - startedAt + delay + 1000 < AI_TOTAL_BUDGET_MS) {
              await sleep(delay);
              continue;
            }
          }
          if (error instanceof AiUnavailableError) throw error;
          throw new AiUnavailableError("Gemini service unavailable");
        }
      }

      throw new AiUnavailableError("Gemini service unavailable");
    },
  };
}

let defaultAnalyzer: AiAnalyzer = createGeminiAnalyzer();

/** Returns the active AiAnalyzer instance. */
export function getDefaultAiAnalyzer(): AiAnalyzer {
  return defaultAnalyzer;
}

/** Swaps or resets the AiAnalyzer instance (used in tests). */
export function setAiAnalyzerForTesting(analyzer: AiAnalyzer | null): void {
  defaultAnalyzer = analyzer ?? createGeminiAnalyzer();
}
