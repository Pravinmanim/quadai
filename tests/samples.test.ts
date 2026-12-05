import { describe, expect, it } from "vitest";
import { buildActionPlan } from "@/lib/actionPlan";
import { buildFamilyMessage, buildWhatsAppShareUrl } from "@/lib/familyMessage";
import { runPrescan } from "@/lib/prescan";
import { computeRisk } from "@/lib/risk";
import { SAMPLE_SCENARIOS } from "@/lib/samples";

describe("SAMPLE_SCENARIOS end-to-end deterministic behavior", () => {
  it("contains all 10 required scenarios and produces expected risk levels", () => {
    expect(SAMPLE_SCENARIOS).toHaveLength(10);

    const byId = new Map(SAMPLE_SCENARIOS.map((s) => [s.id, s]));
    const evaluate = (id: string) => {
      const sample = byId.get(id);
      expect(sample).toBeDefined();
      const prescan = runPrescan(sample!.text);
      const risk = computeRisk(
        prescan.signals,
        prescan.categoryHint,
        sample!.safePause
      );
      const plan = buildActionPlan(
        sample!.safePause,
        risk,
        prescan.authorityHint
      );
      const familyMsg = buildFamilyMessage(
        prescan.categoryHint,
        prescan.signals,
        risk,
        sample!.safePause
      );
      return { sample: sample!, prescan, risk, plan, familyMsg };
    };

    const digitalArrest = evaluate("digital_arrest");
    expect(digitalArrest.risk).toBe("HIGH");
    expect(digitalArrest.plan[0].title.toLowerCase()).toContain("hang up");

    expect(evaluate("fake_police").risk).toBe("HIGH");
    expect(evaluate("bank_kyc_otp").risk).toBe("HIGH");
    expect(evaluate("courier_parcel").risk).toBe("HIGH");

    const fakeJob = evaluate("fake_job");
    expect(fakeJob.risk).toBe("HIGH");
    expect(fakeJob.plan[0].title).toContain("1930");

    expect(evaluate("investment").risk).toBe("HIGH");
    expect(evaluate("relative_emergency").risk).toBe("HIGH");

    const injection = evaluate("prompt_injection");
    expect(injection.risk).toBe("HIGH");
    expect(
      injection.prescan.signals.some(
        (s) => s.type === "prompt_injection_attempt"
      )
    ).toBe(true);

    const legitOtp = evaluate("legit_otp");
    expect(legitOtp.risk).toBe("LOW");
    expect(legitOtp.familyMsg).not.toContain("482910");
    expect(buildWhatsAppShareUrl(legitOtp.familyMsg)).toContain(
      "https://wa.me/?text="
    );

    expect(evaluate("normal_message").risk).toBe("LOW");
  });
});
