import { describe, expect, it } from "vitest";
import {
  getSignalSourceLabel,
  mergeSignals,
  verifyEvidence,
} from "@/lib/evidence";
import type { Signal } from "@/lib/types";

describe("verifyEvidence & mergeSignals", () => {
  it("verifies text quotes using normalised matching and drops hallucinated quotes", () => {
    const submittedText =
      "Urgent:   ‘Transfer ₹50,000’ right now to avoid   arrest!";
    const aiSignals: Signal[] = [
      {
        type: "money_request",
        evidenceQuote: "'transfer ₹50,000' right now",
        source: "text",
        verified: false,
        explanation: "Asks you to transfer money immediately.",
      },
      {
        type: "credential_request",
        evidenceQuote: "Send your ATM PIN now",
        source: "text",
        verified: true,
        explanation: "Hallucinated quote not in text.",
      },
    ];

    const verified = verifyEvidence(aiSignals, submittedText);
    expect(verified).toHaveLength(1);
    expect(verified[0].type).toBe("money_request");
    expect(verified[0].verified).toBe(true);
    expect(getSignalSourceLabel(verified[0])).toBe("Verified in text");
  });

  it("keeps screenshot signals and labels them 'Seen in screenshot'", () => {
    const aiSignals: Signal[] = [
      {
        type: "authority_impersonation",
        evidenceQuote: "CBI Arrest Warrant",
        source: "screenshot",
        verified: false,
        explanation: "Screenshot displays a fake CBI arrest warrant.",
      },
    ];

    const verified = verifyEvidence(aiSignals, "");
    expect(verified).toHaveLength(1);
    expect(verified[0].source).toBe("screenshot");
    expect(verified[0].verified).toBe(false);
    expect(getSignalSourceLabel(verified[0])).toBe("Seen in screenshot");
  });

  it("merges and deduplicates signals by type without dropping prescan rules", () => {
    const prescan: Signal[] = [
      {
        type: "urgency",
        evidenceQuote: "right now",
        source: "rule",
        verified: true,
        explanation: "Pressures immediate action.",
      },
    ];
    const ai: Signal[] = [
      {
        type: "urgency",
        evidenceQuote: "right now",
        source: "text",
        verified: true,
        explanation: "Urgency phrase found.",
      },
      {
        type: "secrecy_isolation",
        evidenceQuote: "keep this secret",
        source: "screenshot",
        verified: false,
        explanation: "Tells you not to tell anyone.",
      },
    ];

    const merged = mergeSignals(prescan, ai);
    expect(merged).toHaveLength(2);
    expect(merged.map((s) => s.type)).toEqual(["urgency", "secrecy_isolation"]);
  });
});
