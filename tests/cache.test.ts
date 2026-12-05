import { beforeEach, describe, expect, it } from "vitest";
import {
  buildAnalysisCacheKey,
  CACHE_MAX_ENTRIES,
  CACHE_TTL_MS,
  getCachedResult,
  resetResultCache,
  setCachedResult,
} from "@/lib/cache";
import type { AnalysisResult } from "@/lib/types";

const SAMPLE_RESULT: AnalysisResult = {
  riskLevel: "HIGH",
  category: "digital_arrest",
  summary: "Digital arrest scam.",
  signals: [],
  actionPlan: [],
  verifyAdvice: [],
  familyMessage: "ScamShield alert.",
  analysisMode: "ai",
  notices: [],
};

describe("LRU result cache", () => {
  beforeEach(() => {
    resetResultCache();
  });

  it("normalises text when generating cache keys and does not collide across safePause answers", () => {
    const k1 = buildAnalysisCacheKey({
      text: "  Hello   ‘World’ ",
      images: [],
      safePause: { onCallNow: false, sharedCredentials: false, sentMoney: false },
    });
    const k2 = buildAnalysisCacheKey({
      text: "hello 'world'",
      images: [],
      safePause: { onCallNow: false, sharedCredentials: false, sentMoney: false },
    });
    const k3 = buildAnalysisCacheKey({
      text: "hello 'world'",
      images: [],
      safePause: { onCallNow: true, sharedCredentials: false, sentMoney: false },
    });

    expect(k1).toBe(k2);
    expect(k1).not.toBe(k3);
  });

  it("expires entries after 10-minute TTL", () => {
    const t0 = 1_000_000;
    setCachedResult("k-ttl", SAMPLE_RESULT, t0);
    expect(getCachedResult("k-ttl", t0 + 1000)).toEqual(SAMPLE_RESULT);
    expect(getCachedResult("k-ttl", t0 + CACHE_TTL_MS)).toBeNull();
  });

  it("evicts least recently used entry when exceeding max 50 entries", () => {
    const t0 = 1_000_000;
    for (let i = 0; i < CACHE_MAX_ENTRIES; i++) {
      setCachedResult(`k-${i}`, SAMPLE_RESULT, t0);
    }
    // Access k-0 so k-1 becomes least recently used
    expect(getCachedResult("k-0", t0 + 1)).not.toBeNull();

    setCachedResult("k-new", SAMPLE_RESULT, t0 + 2);
    expect(getCachedResult("k-0", t0 + 3)).not.toBeNull();
    expect(getCachedResult("k-1", t0 + 3)).toBeNull();
  });
});
