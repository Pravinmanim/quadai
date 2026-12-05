"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { ActionStep, RiskLevel } from "@/lib/types";

interface ReadAloudProps {
  riskLevel: RiskLevel;
  summary: string;
  actionPlan: ActionStep[];
}

const emptySubscribe = () => () => {};

export function ReadAloud({ riskLevel, summary, actionPlan }: ReadAloudProps) {
  const [speaking, setSpeaking] = useState(false);
  const supported = useSyncExternalStore(
    emptySubscribe,
    () => typeof window !== "undefined" && "speechSynthesis" in window,
    () => false
  );

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function stopSpeaking() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }

  function startSpeaking() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    window.speechSynthesis.cancel();

    const riskText =
      riskLevel === "HIGH"
        ? "High risk warning."
        : riskLevel === "MEDIUM"
        ? "Medium risk warning."
        : "Low warnings found, still verify independently.";

    const stepsText = actionPlan
      .map((step) => `Step ${step.priority}: ${step.title}. ${step.detail}`)
      .join(" ");

    const utterance = new SpeechSynthesisUtterance(
      `${riskText} ${summary} What to do now. ${stepsText}`
    );
    utterance.lang = "en-IN";
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  if (!supported) {
    return (
      <p className="text-xs text-[#94A3B8]">
        Read aloud is unavailable in this browser.
      </p>
    );
  }

  return (
    <button
      type="button"
      onClick={speaking ? stopSpeaking : startSpeaking}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[12px] border border-[#24314F] bg-[#16213A] px-4 py-2.5 text-sm font-semibold text-[#F1F5F9] transition-colors hover:border-[#3B82F6]"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        className="h-4 w-4 shrink-0 text-[#3B82F6]"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M11 5L6 9H3v6h3l5 4V5z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.5 8.5a5 5 0 010 7m3-9.5a8.5 8.5 0 010 12"
        />
      </svg>
      <span>{speaking ? "Stop reading aloud" : "Read result aloud"}</span>
    </button>
  );
}
