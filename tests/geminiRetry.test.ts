import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AiUnavailableError, createGeminiAnalyzer } from "@/lib/ai/gemini";

const VALID_AI_JSON = JSON.stringify({
  scamCategory: "digital_arrest",
  claimedAuthority: "police_cbi_govt",
  signals: [],
  summaryForUser: "Digital arrest scam detected.",
  uncertainty: "low",
  unreadableScreenshot: false,
});

describe("Gemini retry and error handling", () => {
  const originalKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    process.env.GEMINI_API_KEY = "test-key-not-real";
  });

  afterEach(() => {
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;
    vi.restoreAllMocks();
  });

  it("retries exactly once on 429 transient error and succeeds on second attempt", async () => {
    const sleepMock = vi.fn(async () => {});
    const generateContent = vi
      .fn()
      .mockRejectedValueOnce(Object.assign(new Error("429 Too Many Requests"), { status: 429 }))
      .mockResolvedValueOnce({ text: VALID_AI_JSON });

    const analyzer = createGeminiAnalyzer({
      generateContent,
      sleep: sleepMock,
      jitterMs: () => 950,
    });

    const result = await analyzer.analyze({
      text: "CBI digital arrest warning",
      images: [],
    });

    expect(result.scamCategory).toBe("digital_arrest");
    expect(generateContent).toHaveBeenCalledTimes(2);
    expect(sleepMock).toHaveBeenCalledTimes(1);
    expect(sleepMock).toHaveBeenCalledWith(950);
  });

  it("does NOT retry on 400 validation errors and throws AiUnavailableError", async () => {
    const sleepMock = vi.fn(async () => {});
    const generateContent = vi
      .fn()
      .mockRejectedValue(Object.assign(new Error("400 Bad Request"), { status: 400 }));

    const analyzer = createGeminiAnalyzer({
      generateContent,
      sleep: sleepMock,
      jitterMs: () => 900,
    });

    await expect(
      analyzer.analyze({ text: "test message", images: [] })
    ).rejects.toBeInstanceOf(AiUnavailableError);

    expect(generateContent).toHaveBeenCalledTimes(1);
    expect(sleepMock).not.toHaveBeenCalled();
  });

  it("falls back cleanly without exceeding 1 retry when 503 persists", async () => {
    const sleepMock = vi.fn(async () => {});
    const generateContent = vi
      .fn()
      .mockRejectedValue(Object.assign(new Error("503 Unavailable"), { status: 503 }));

    const analyzer = createGeminiAnalyzer({
      generateContent,
      sleep: sleepMock,
      jitterMs: () => 1000,
    });

    await expect(
      analyzer.analyze({ text: "test message", images: [] })
    ).rejects.toBeInstanceOf(AiUnavailableError);

    expect(generateContent).toHaveBeenCalledTimes(2);
    expect(sleepMock).toHaveBeenCalledTimes(1);
  });
});
