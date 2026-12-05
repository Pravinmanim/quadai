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
      <p className="text-sm text-slate-400">
        Read aloud is unavailable until supported by this browser.
      </p>
    );
  }

  return (
    <button
      type="button"
      onClick={speaking ? stopSpeaking : startSpeaking}
      className="min-h-12 rounded-lg border border-slate-500 bg-slate-800 px-4 py-2.5 text-base font-semibold text-slate-100 hover:border-sky-400 hover:bg-slate-700"
    >
      {speaking ? "Stop reading" : "Read result aloud"}
    </button>
  );
}
