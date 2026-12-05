import type { ApiError, ErrorCode } from "./types";

const ERROR_DETAILS: Record<ErrorCode, { status: number; message: string }> = {
  EMPTY_INPUT: {
    status: 400,
    message: "Please paste a suspicious message or add a screenshot to check.",
  },
  TEXT_TOO_SHORT: {
    status: 400,
    message:
      "Please paste at least 10 characters of the message, or add a screenshot.",
  },
  TEXT_TOO_LONG: {
    status: 400,
    message:
      "The message is too long. Please keep it under 5,000 characters.",
  },
  TOO_MANY_IMAGES: {
    status: 400,
    message: "You can upload up to 2 screenshots at a time.",
  },
  IMAGE_TOO_LARGE: {
    status: 413,
    message:
      "One of the screenshots is too large. Each image must be 1.5 MB or smaller.",
  },
  UNSUPPORTED_IMAGE: {
    status: 415,
    message: "Only JPEG, PNG, and WebP screenshots are supported.",
  },
  INVALID_IMAGE_SIGNATURE: {
    status: 415,
    message:
      "This file does not look like a valid JPEG, PNG, or WebP screenshot.",
  },
  INVALID_SAFEPAUSE: {
    status: 400,
    message: "Please answer all three quick safety questions before checking.",
  },
  INVALID_JSON: {
    status: 400,
    message: "We could not read your request. Please try again.",
  },
  PAYLOAD_TOO_LARGE: {
    status: 413,
    message:
      "Your request is too large. Please use smaller screenshots or shorter text.",
  },
  METHOD_NOT_ALLOWED: {
    status: 405,
    message: "This action is not supported here.",
  },
  RATE_LIMITED: {
    status: 429,
    message:
      "Too many checks right now. Please pause for a minute and try again.",
  },
  INTERNAL_ERROR: {
    status: 500,
    message:
      "Something went wrong while checking. If you feel unsafe, hang up and call 1930.",
  },
};

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;

  constructor(code: ErrorCode, customMessage?: string) {
    const info = ERROR_DETAILS[code];
    super(customMessage ?? info.message);
    this.name = "AppError";
    this.code = code;
    this.status = info.status;
  }
}

/** Returns the HTTP status code mapped to a given ErrorCode. */
export function getStatusForErrorCode(code: ErrorCode): number {
  return ERROR_DETAILS[code].status;
}

/** Builds a standardized plain-English ApiError payload. */
export function createApiErrorBody(
  code: ErrorCode,
  customMessage?: string
): ApiError {
  return {
    error: {
      code,
      message: customMessage ?? ERROR_DETAILS[code].message,
    },
  };
}
