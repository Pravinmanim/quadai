import { describe, expect, it } from "vitest";
import { MAX_IMAGE_BYTES, validateImageInput } from "@/lib/imageValidation";
import { AppError } from "@/lib/errors";

function expectImageError(fn: () => unknown, code: string) {
  try {
    fn();
    expect.fail(`Expected AppError ${code}`);
  } catch (err) {
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).code).toBe(code);
  }
}

describe("validateImageInput", () => {
  it("accepts valid JPEG, PNG, and WebP signatures", () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]).toString(
      "base64"
    );
    const png = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]).toString("base64");
    const webpHeader = Buffer.alloc(16);
    webpHeader.write("RIFF", 0, "ascii");
    webpHeader.write("WEBP", 8, "ascii");
    const webp = webpHeader.toString("base64");

    expect(
      validateImageInput({ mimeType: "image/jpeg", dataBase64: jpeg }).length
    ).toBeGreaterThan(0);
    expect(
      validateImageInput({ mimeType: "image/png", dataBase64: png }).length
    ).toBeGreaterThan(0);
    expect(
      validateImageInput({ mimeType: "image/webp", dataBase64: webp }).length
    ).toBeGreaterThan(0);
  });

  it("rejects unsupported MIME types such as SVG, GIF, PDF, HEIC", () => {
    const dataBase64 = Buffer.from("<svg></svg>").toString("base64");
    for (const mimeType of [
      "image/svg+xml",
      "image/gif",
      "application/pdf",
      "image/heic",
    ]) {
      expectImageError(
        () => validateImageInput({ mimeType, dataBase64 }),
        "UNSUPPORTED_IMAGE"
      );
    }
  });

  it("rejects spoofed or invalid magic bytes with INVALID_IMAGE_SIGNATURE", () => {
    const exeBytes = Buffer.from("MZfake-exe-payload").toString("base64");
    expectImageError(
      () => validateImageInput({ mimeType: "image/jpeg", dataBase64: exeBytes }),
      "INVALID_IMAGE_SIGNATURE"
    );

    const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]).toString(
      "base64"
    );
    expectImageError(
      () => validateImageInput({ mimeType: "image/jpeg", dataBase64: pngBytes }),
      "INVALID_IMAGE_SIGNATURE"
    );
  });

  it("rejects images larger than 1.5 MB decoded with IMAGE_TOO_LARGE", () => {
    const oversized = Buffer.alloc(MAX_IMAGE_BYTES + 1);
    oversized[0] = 0xff;
    oversized[1] = 0xd8;
    oversized[2] = 0xff;
    expectImageError(
      () =>
        validateImageInput({
          mimeType: "image/jpeg",
          dataBase64: oversized.toString("base64"),
        }),
      "IMAGE_TOO_LARGE"
    );
  });
});
