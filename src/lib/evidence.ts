import { isLegitimateOtpDeliveryText } from "./prescan";
import type { Signal } from "./types";

/**
 * Normalises text for quote verification:
 * lowercases, unifies curly/smart quotes, and collapses whitespace.
 */
export function normalizeForQuoteMatch(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Verifies AI-extracted signals against the user's submitted text.
 * - Text-sourced signals: kept with verified=true ONLY if quote is a substring of submitted text; dropped otherwise.
 * - Screenshot-sourced signals: kept with verified=false and source="screenshot" ("Seen in screenshot").
 */
export function verifyEvidence(
  aiSignals: Signal[],
  submittedText: string
): Signal[] {
  const normalizedSubmitted = normalizeForQuoteMatch(submittedText);
  const legitOtpText =
    submittedText.trim().length > 0 && isLegitimateOtpDeliveryText(submittedText);
  const verifiedSignals: Signal[] = [];

  for (const signal of aiSignals) {
    if (signal.source === "screenshot") {
      verifiedSignals.push({
        ...signal,
        source: "screenshot",
        verified: false,
        evidenceQuote: signal.evidenceQuote?.trim() || "Seen in screenshot",
      });
      continue;
    }

    if (signal.source === "text") {
      if (
        legitOtpText &&
        (signal.type === "credential_request" || signal.type === "money_request")
      ) {
        continue;
      }
      if (!signal.evidenceQuote || !normalizedSubmitted) {
        continue;
      }
      const normalizedQuote = normalizeForQuoteMatch(signal.evidenceQuote);
      if (!normalizedQuote || !normalizedSubmitted.includes(normalizedQuote)) {
        continue;
      }
      verifiedSignals.push({
        ...signal,
        source: "text",
        verified: true,
      });
    }
  }

  return verifiedSignals;
}

/**
 * Returns the user-facing provenance label for a signal card.
 */
export function getSignalSourceLabel(signal: Signal): string {
  if (signal.source === "screenshot") {
    return "Seen in screenshot";
  }
  if (signal.source === "text" && signal.verified) {
    return "Verified in text";
  }
  return "Rule match";
}

/**
 * Merges deterministic prescan signals with verified AI signals, deduplicating by type.
 * Prescan signals are never dropped so AI can only add signals, never remove them.
 */
export function mergeSignals(
  prescanSignals: Signal[],
  verifiedAiSignals: Signal[]
): Signal[] {
  const byType = new Map<Signal["type"], Signal>();

  for (const signal of prescanSignals) {
    if (!byType.has(signal.type)) {
      byType.set(signal.type, signal);
    }
  }

  for (const aiSignal of verifiedAiSignals) {
    const existing = byType.get(aiSignal.type);
    if (!existing) {
      byType.set(aiSignal.type, aiSignal);
    } else if (
      aiSignal.source === "text" &&
      aiSignal.verified &&
      existing.source === "rule" &&
      aiSignal.explanation.length > existing.explanation.length
    ) {
      // Keep verified quote while preserving richer AI explanation if desired
      byType.set(aiSignal.type, {
        ...existing,
        explanation: aiSignal.explanation,
      });
    }
  }

  return Array.from(byType.values());
}
