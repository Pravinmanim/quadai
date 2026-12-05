"use client";

import { MAX_TEXT_LENGTH } from "@/lib/schema";

interface ScamInputProps {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
}

export function ScamInput({ value, onChange, disabled }: ScamInputProps) {
  const remaining = MAX_TEXT_LENGTH - value.length;

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-4 space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor="scam-message-input"
          className="text-lg font-bold text-slate-50"
        >
          Paste the suspicious message
        </label>
        {value.length > 0 && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange("")}
            className="min-h-12 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50"
          >
            Clear text
          </button>
        )}
      </div>

      <p id="scam-input-hint" className="text-sm text-slate-300">
        Any language works (English, Hinglish, Tamil, Hindi, etc.). Results are
        always shown in simple English. Up to {MAX_TEXT_LENGTH.toLocaleString()}{" "}
        characters.
      </p>

      <textarea
        id="scam-message-input"
        aria-describedby="scam-input-hint scam-input-count"
        rows={6}
        maxLength={MAX_TEXT_LENGTH}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste the SMS, WhatsApp message, email, or what the caller is saying..."
        className="w-full rounded-lg border border-slate-600 bg-slate-950 p-3.5 text-base leading-relaxed text-slate-50 placeholder:text-slate-400 disabled:opacity-60"
      />

      <p
        id="scam-input-count"
        className={`text-right text-sm ${
          remaining < 200 ? "text-amber-300" : "text-slate-400"
        }`}
      >
        {value.length.toLocaleString()} / {MAX_TEXT_LENGTH.toLocaleString()}{" "}
        characters
      </p>
    </div>
  );
}
