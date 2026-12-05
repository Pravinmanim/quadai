import { AppError } from "./errors";
import type { ImageInput } from "./types";

export const MAX_IMAGE_COUNT = 2;
export const MAX_IMAGE_BYTES = 1_572_864; // 1.5 MB decoded

const ALLOWED_MIME_TYPES = new Set<ImageInput["mimeType"]>([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

/** Returns true when mimeType is JPEG, PNG, or WebP. */
export function isSupportedImageMime(
  mimeType: string
): mimeType is ImageInput["mimeType"] {
  return ALLOWED_MIME_TYPES.has(mimeType as ImageInput["mimeType"]);
}

/**
 * Decodes base64 (rejecting malformed base64) and returns the raw bytes.
 */
export function decodeBase64Image(dataBase64: string): Buffer {
  const cleaned = dataBase64.replace(/\s+/g, "");
  if (!cleaned || cleaned.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) {
    throw new AppError("INVALID_IMAGE_SIGNATURE");
  }
  const buffer = Buffer.from(cleaned, "base64");
  if (buffer.length === 0) {
    throw new AppError("INVALID_IMAGE_SIGNATURE");
  }
  return buffer;
}

/**
 * Checks image magic bytes against the declared MIME type.
 * JPEG: FF D8 FF
 * PNG:  89 50 4E 47
 * WebP: "RIFF" ... "WEBP"
 */
export function hasValidImageSignature(
  bytes: Uint8Array,
  mimeType: ImageInput["mimeType"]
): boolean {
  if (mimeType === "image/jpeg") {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    return (
      bytes.length >= 4 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }

  if (mimeType === "image/webp") {
    if (bytes.length < 12) return false;
    const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    const webp = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    return riff === "RIFF" && webp === "WEBP";
  }

  return false;
}

/**
 * Validates image MIME, decoded size (<= 1.5 MB), and magic bytes.
 * Returns the decoded Buffer for downstream AI processing.
 */
export function validateImageInput(image: {
  mimeType: string;
  dataBase64: string;
}): Buffer {
  if (!isSupportedImageMime(image.mimeType)) {
    throw new AppError("UNSUPPORTED_IMAGE");
  }

  // Fast upper-bound check before decoding huge base64 strings
  const approxBytes = Math.floor((image.dataBase64.length * 3) / 4);
  if (approxBytes > MAX_IMAGE_BYTES + 1024) {
    throw new AppError("IMAGE_TOO_LARGE");
  }

  const buffer = decodeBase64Image(image.dataBase64);
  if (buffer.byteLength > MAX_IMAGE_BYTES) {
    throw new AppError("IMAGE_TOO_LARGE");
  }

  if (!hasValidImageSignature(buffer, image.mimeType)) {
    throw new AppError("INVALID_IMAGE_SIGNATURE");
  }

  return buffer;
}
