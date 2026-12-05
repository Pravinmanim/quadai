import { createHash } from "node:crypto";
import { normalizeForQuoteMatch } from "./evidence";
import type { AnalysisResult, ImageInput, SafePauseAnswers } from "./types";

export const CACHE_MAX_ENTRIES = 50;
export const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

interface CacheEntry {
  result: AnalysisResult;
  expiresAt: number;
}

const resultCache = new Map<string, CacheEntry>();

/** Builds a SHA-256 cache key from normalised text, image hashes, and SafePause answers. */
export function buildAnalysisCacheKey(input: {
  text: string;
  images: ImageInput[];
  safePause: SafePauseAnswers;
}): string {
  const normalizedText = normalizeForQuoteMatch(input.text);
  const imageHashes = input.images.map((img) =>
    createHash("sha256")
      .update(`${img.mimeType}:${img.dataBase64}`)
      .digest("hex")
  );
  const keyPayload = JSON.stringify({
    text: normalizedText,
    images: imageHashes,
    safePause: {
      onCallNow: input.safePause.onCallNow,
      sharedCredentials: input.safePause.sharedCredentials,
      sentMoney: input.safePause.sentMoney,
    },
  });
  return createHash("sha256").update(keyPayload).digest("hex");
}

/** Returns a cached AnalysisResult if present and unexpired (updating LRU order), or null. */
export function getCachedResult(
  key: string,
  now: number = Date.now()
): AnalysisResult | null {
  const entry = resultCache.get(key);
  if (!entry) return null;

  if (entry.expiresAt <= now) {
    resultCache.delete(key);
    return null;
  }

  resultCache.delete(key);
  resultCache.set(key, entry);
  return structuredClone(entry.result);
}

/** Stores an AnalysisResult in the bounded LRU cache without storing raw user inputs. */
export function setCachedResult(
  key: string,
  result: AnalysisResult,
  now: number = Date.now()
): void {
  if (resultCache.has(key)) {
    resultCache.delete(key);
  } else if (resultCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = resultCache.keys().next().value;
    if (oldestKey !== undefined) {
      resultCache.delete(oldestKey);
    }
  }

  resultCache.set(key, {
    result: structuredClone(result),
    expiresAt: now + CACHE_TTL_MS,
  });
}

/** Clears the in-memory analysis result cache (used in tests). */
export function resetResultCache(): void {
  resultCache.clear();
}
