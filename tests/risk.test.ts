import { describe, expect, it } from "vitest";
import { computeRisk, LOW_RISK_MESSAGE } from "@/lib/risk";
import type { Signal } from "@/lib/types";

function sig(type: Signal["type"]): Signal {
  return {
    type,
    evidenceQuote: "sample",
    source: "rule",
    verified: true,
    explanation: "Sample explanation.",
  };
}

const ALL_FALSE = {
  onCallNow: false,
  sharedCredentials: false,
  sentMoney: false,
};

describe("computeRisk", () => {
  it("returns HIGH when credential_request is present", () => {
    expect(computeRisk([sig("credential_request")], "bank_kyc_otp", ALL_FALSE)).toBe(
      "HIGH"
    );
  });

  it("returns HIGH for digital_arrest category even with minimal signals", () => {
    expect(computeRisk([], "digital_arrest", ALL_FALSE)).toBe("HIGH");
  });

  it("returns HIGH when authority_impersonation combines with stay_on_call or secrecy_isolation", () => {
    expect(
      computeRisk(
        [sig("authority_impersonation"), sig("stay_on_call")],
        "fake_police_govt",
        ALL_FALSE
      )
    ).toBe("HIGH");
    expect(
      computeRisk(
        [sig("authority_impersonation"), sig("secrecy_isolation")],
        "fake_police_govt",
        ALL_FALSE
      )
    ).toBe("HIGH");
  });

  it("returns HIGH when sentMoney or sharedCredentials is true with >=1 signal", () => {
    expect(
      computeRisk([sig("urgency")], "other", {
        ...ALL_FALSE,
        sentMoney: true,
      })
    ).toBe("HIGH");
    expect(
      computeRisk([sig("suspicious_link")], "phishing_link", {
        ...ALL_FALSE,
        sharedCredentials: true,
      })
    ).toBe("HIGH");
  });

  it("returns MEDIUM for single medium-risk signal, >=2 signals, prompt injection, or onCallNow+signal", () => {
    expect(computeRisk([sig("suspicious_link")], "phishing_link", ALL_FALSE)).toBe(
      "MEDIUM"
    );
    expect(
      computeRisk([sig("urgency"), sig("secrecy_isolation")], "other", ALL_FALSE)
    ).toBe("MEDIUM");
    expect(
      computeRisk([sig("prompt_injection_attempt")], "other", ALL_FALSE)
    ).toBe("MEDIUM");
    expect(
      computeRisk([sig("urgency")], "other", { ...ALL_FALSE, onCallNow: true })
    ).toBe("MEDIUM");
  });

  it("never lowers risk below prescanFloor", () => {
    expect(computeRisk([], "none", ALL_FALSE, "HIGH")).toBe("HIGH");
    expect(computeRisk([sig("urgency")], "none", ALL_FALSE, "MEDIUM")).toBe(
      "MEDIUM"
    );
  });

  it("LOW message never uses the word 'safe'", () => {
    expect(computeRisk([], "none", ALL_FALSE)).toBe("LOW");
    expect(LOW_RISK_MESSAGE.toLowerCase()).not.toContain("safe");
  });
});
