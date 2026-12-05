import { describe, expect, it } from "vitest";
import { buildActionPlan } from "@/lib/actionPlan";

describe("buildActionPlan", () => {
  it("puts 'Hang up' first when onCallNow is true", () => {
    const plan = buildActionPlan(
      { onCallNow: true, sharedCredentials: false, sentMoney: true },
      "HIGH",
      "police_cbi_govt"
    );
    expect(plan[0].title.toLowerCase()).toContain("hang up");
    expect(plan[0].urgent).toBe(true);
    expect(plan[1].title).toContain("1930");
  });

  it("puts 1930 within the first two steps whenever sentMoney is true", () => {
    const planWithoutCall = buildActionPlan(
      { onCallNow: false, sharedCredentials: false, sentMoney: true },
      "HIGH",
      "bank"
    );
    expect(planWithoutCall[0].title).toContain("1930");
    expect(planWithoutCall[0].link).toBe("tel:1930");

    const planWithCall = buildActionPlan(
      { onCallNow: true, sharedCredentials: true, sentMoney: true },
      "HIGH",
      "bank"
    );
    const firstTwoText = planWithCall
      .slice(0, 2)
      .map((s) => s.title)
      .join(" ");
    expect(firstTwoText).toContain("1930");
  });

  it("changes the action plan for each SafePause answer", () => {
    const base = buildActionPlan(
      { onCallNow: false, sharedCredentials: false, sentMoney: false },
      "HIGH",
      "bank"
    );
    const withCall = buildActionPlan(
      { onCallNow: true, sharedCredentials: false, sentMoney: false },
      "HIGH",
      "bank"
    );
    const withCreds = buildActionPlan(
      { onCallNow: false, sharedCredentials: true, sentMoney: false },
      "HIGH",
      "bank"
    );
    const withMoney = buildActionPlan(
      { onCallNow: false, sharedCredentials: false, sentMoney: true },
      "HIGH",
      "bank"
    );

    expect(withCall.map((s) => s.title)).not.toEqual(base.map((s) => s.title));
    expect(withCreds.map((s) => s.title)).not.toEqual(base.map((s) => s.title));
    expect(withMoney.map((s) => s.title)).not.toEqual(base.map((s) => s.title));
    expect(withCreds.some((s) => s.title.toLowerCase().includes("secure"))).toBe(
      true
    );
  });

  it("keeps max 7 steps and handles LOW risk calmly", () => {
    const full = buildActionPlan(
      { onCallNow: true, sharedCredentials: true, sentMoney: true },
      "HIGH",
      "police_cbi_govt"
    );
    expect(full.length).toBeLessThanOrEqual(7);
    expect(full.map((s) => s.priority)).toEqual(
      full.map((_, idx) => idx + 1)
    );

    const low = buildActionPlan(
      { onCallNow: false, sharedCredentials: false, sentMoney: false },
      "LOW",
      "none"
    );
    expect(low.some((s) => s.detail.toLowerCase().includes("feels off"))).toBe(
      true
    );
  });
});
