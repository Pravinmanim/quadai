import { afterEach, describe, expect, it } from "vitest";
import { GET } from "@/app/api/health/route";

describe("GET /api/health", () => {
  const originalKey = process.env.GEMINI_API_KEY;

  afterEach(() => {
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;
  });

  it("returns ok and aiConfigured without leaking the API key", async () => {
    const secretSentinel = "SECRET_SENTINEL_DO_NOT_LEAK_12345";
    process.env.GEMINI_API_KEY = secretSentinel;

    const res = await GET();
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).not.toContain(secretSentinel);

    const json = JSON.parse(text) as { ok: boolean; aiConfigured: boolean };
    expect(json).toEqual({ ok: true, aiConfigured: true });
  });

  it("reports aiConfigured=false cleanly when GEMINI_API_KEY is missing", async () => {
    delete process.env.GEMINI_API_KEY;
    const res = await GET();
    expect(res.status).toBe(200);
    const json = (await res.json()) as { ok: boolean; aiConfigured: boolean };
    expect(json).toEqual({ ok: true, aiConfigured: false });
  });
});
