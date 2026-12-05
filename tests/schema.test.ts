import { describe, expect, it } from "vitest";
import { AppError } from "@/lib/errors";
import { MAX_TEXT_LENGTH, validateAnalyzeRequest } from "@/lib/schema";

const VALID_SAFE_PAUSE = {
  onCallNow: false,
  sharedCredentials: false,
  sentMoney: false,
};

const VALID_PNG_BASE64 = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]).toString("base64");

function expectAppErrorCode(fn: () => unknown, code: string) {
  try {
    fn();
    expect.fail(`Expected AppError with code ${code}`);
  } catch (err) {
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).code).toBe(code);
  }
}

describe("validateAnalyzeRequest", () => {
  it("accepts valid text and safePause", () => {
    const res = validateAnalyzeRequest({
      text: "  CBI officer asking for ₹50,000 immediately  ",
      images: [],
      safePause: VALID_SAFE_PAUSE,
    });
    expect(res.text).toBe("CBI officer asking for ₹50,000 immediately");
    expect(res.images).toHaveLength(0);
    expect(res.safePause).toEqual(VALID_SAFE_PAUSE);
  });

  it("rejects empty input with EMPTY_INPUT", () => {
    expectAppErrorCode(
      () =>
        validateAnalyzeRequest({
          text: "",
          images: [],
          safePause: VALID_SAFE_PAUSE,
        }),
      "EMPTY_INPUT"
    );
  });

  it("rejects whitespace-only input with EMPTY_INPUT", () => {
    expectAppErrorCode(
      () =>
        validateAnalyzeRequest({
          text: "   \n\t  ",
          images: [],
          safePause: VALID_SAFE_PAUSE,
        }),
      "EMPTY_INPUT"
    );
  });

  it("rejects text shorter than 10 meaningful chars with TEXT_TOO_SHORT", () => {
    expectAppErrorCode(
      () =>
        validateAnalyzeRequest({
          text: "hi   there",
          images: [],
          safePause: VALID_SAFE_PAUSE,
        }),
      "TEXT_TOO_SHORT"
    );
  });

  it("allows empty text when at least 1 valid screenshot is provided", () => {
    const res = validateAnalyzeRequest({
      text: "",
      images: [{ mimeType: "image/png", dataBase64: VALID_PNG_BASE64 }],
      safePause: VALID_SAFE_PAUSE,
    });
    expect(res.images).toHaveLength(1);
  });

  it("rejects text over 5,000 chars with TEXT_TOO_LONG", () => {
    expectAppErrorCode(
      () =>
        validateAnalyzeRequest({
          text: "a".repeat(MAX_TEXT_LENGTH + 1),
          images: [],
          safePause: VALID_SAFE_PAUSE,
        }),
      "TEXT_TOO_LONG"
    );
  });

  it("rejects more than 2 images with TOO_MANY_IMAGES", () => {
    expectAppErrorCode(
      () =>
        validateAnalyzeRequest({
          text: "",
          images: [
            { mimeType: "image/png", dataBase64: VALID_PNG_BASE64 },
            { mimeType: "image/png", dataBase64: VALID_PNG_BASE64 },
            { mimeType: "image/png", dataBase64: VALID_PNG_BASE64 },
          ],
          safePause: VALID_SAFE_PAUSE,
        }),
      "TOO_MANY_IMAGES"
    );
  });

  it("rejects missing or invalid safePause with INVALID_SAFEPAUSE", () => {
    expectAppErrorCode(
      () =>
        validateAnalyzeRequest({
          text: "Valid message longer than ten characters",
          images: [],
        }),
      "INVALID_SAFEPAUSE"
    );
    expectAppErrorCode(
      () =>
        validateAnalyzeRequest({
          text: "Valid message longer than ten characters",
          images: [],
          safePause: { onCallNow: true, sharedCredentials: false },
        }),
      "INVALID_SAFEPAUSE"
    );
  });

  it("rejects non-object payload with INVALID_JSON", () => {
    expectAppErrorCode(() => validateAnalyzeRequest(null), "INVALID_JSON");
    expectAppErrorCode(() => validateAnalyzeRequest(["bad"]), "INVALID_JSON");
  });
});
