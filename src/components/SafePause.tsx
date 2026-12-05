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
  helper: string;
}

const QUESTIONS: QuestionConfig[] = [
  {
    key: "onCallNow",
    question: "Are you on a phone or video call with them right now?",
    helper: "Includes WhatsApp, Skype, or regular calls.",
  },
  {
    key: "sharedCredentials",
    question: "Have you shared any OTP, PIN, password, or card details?",
    helper: "Or typed them into a link they sent you.",
  },
  {
    key: "sentMoney",
    question: "Have you already sent any money or UPI transfer?",
    helper: "Includes bank transfer, UPI, or deposit.",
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
    <fieldset
      disabled={disabled}
      className="rounded-xl border border-slate-700 bg-slate-900 p-4 space-y-4"
    >
      <legend className="px-1 text-lg font-bold text-slate-50">
        SafePause — 3 quick safety questions
      </legend>
      <p className="text-sm text-slate-300">
        Your answers help us put the most urgent step first.
      </p>

      <div className="space-y-4">
        {QUESTIONS.map((q) => {
          const current = value[q.key];
          return (
            <div
              key={q.key}
              className="rounded-lg border border-slate-700 bg-slate-950 p-3.5 space-y-3"
            >
              <div>
                <p className="text-base font-semibold text-slate-100">
                  {q.question}
                </p>
                <p className="text-sm text-slate-300">{q.helper}</p>
              </div>

              <div className="grid grid-cols-2 gap-3" role="group" aria-label={q.question}>
                <button
                  type="button"
                  aria-pressed={current === false}
                  onClick={() => setAnswer(q.key, false)}
                  className={`min-h-12 rounded-lg border px-4 py-2.5 text-base font-semibold transition-colors ${
                    current === false
                      ? "border-sky-400 bg-sky-950 text-sky-100"
                      : "border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700"
                  }`}
                >
                  No
                </button>
                <button
                  type="button"
                  aria-pressed={current === true}
                  onClick={() => setAnswer(q.key, true)}
                  className={`min-h-12 rounded-lg border px-4 py-2.5 text-base font-semibold transition-colors ${
                    current === true
                      ? "border-amber-400 bg-amber-950 text-amber-100"
                      : "border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700"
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
