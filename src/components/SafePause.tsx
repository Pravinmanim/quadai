"use client";

import type { SafePauseAnswers } from "@/lib/types";

interface SafePauseProps {
  value: SafePauseAnswers;
  onChange: (next: SafePauseAnswers) => void;
  disabled?: boolean;
}

interface QuestionConfig {
  key: keyof SafePauseAnswers;
  question: string;
}

const QUESTIONS: QuestionConfig[] = [
  {
    key: "onCallNow",
    question: "Are you on a call or video call with them right now?",
  },
  {
    key: "sharedCredentials",
    question: "Have you shared an OTP, PIN, password, or card details?",
  },
  {
    key: "sentMoney",
    question: "Have you already sent any money or UPI transfer?",
  },
];

export function SafePause({ value, onChange, disabled }: SafePauseProps) {
  function setAnswer(key: keyof SafePauseAnswers, answer: boolean) {
    onChange({
      ...value,
      [key]: answer,
    });
  }

  return (
    <fieldset disabled={disabled} className="space-y-3 border-0 p-0">
      <legend className="text-base font-bold tracking-tight text-[#F1F5F9]">
        SafePause — 3 quick questions
      </legend>

      <div className="space-y-2.5">
        {QUESTIONS.map((q) => {
          const current = value[q.key];
          return (
            <div
              key={q.key}
              className="ss-raised flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-sm font-medium leading-snug text-[#F1F5F9]">
                {q.question}
              </p>

              <div
                className="grid shrink-0 grid-cols-2 rounded-[12px] border border-[#24314F] bg-[#0B1220] p-1 sm:w-44"
                role="group"
                aria-label={q.question}
              >
                <button
                  type="button"
                  aria-pressed={current === false}
                  onClick={() => setAnswer(q.key, false)}
                  className={`min-h-12 rounded-[10px] px-3 py-2 text-sm font-semibold transition-colors ${
                    current === false
                      ? "bg-[#2563EB] text-white"
                      : "text-[#94A3B8] hover:text-[#F1F5F9]"
                  }`}
                >
                  No
                </button>
                <button
                  type="button"
                  aria-pressed={current === true}
                  onClick={() => setAnswer(q.key, true)}
                  className={`min-h-12 rounded-[10px] px-3 py-2 text-sm font-semibold transition-colors ${
                    current === true
                      ? "bg-[#F59E0B] text-[#0B1220]"
                      : "text-[#94A3B8] hover:text-[#F1F5F9]"
                  }`}
                >
                  Yes
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
