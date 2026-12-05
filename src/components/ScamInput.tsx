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
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor="scam-message-input"
          className="text-base font-bold tracking-tight text-[#F1F5F9]"
        >
          Paste the suspicious message
        </label>
        {value.length > 0 && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange("")}
            className="min-h-12 rounded-[12px] border border-[#24314F] bg-[#16213A] px-3 py-2 text-xs font-semibold text-[#F1F5F9] hover:border-[#3B82F6] disabled:opacity-50"
          >
            Clear
          </button>
        )}
      </div>

      <p id="scam-input-hint" className="text-xs text-[#94A3B8]">
        Any language works (English, Hinglish, Tamil, Hindi). Results are
        always in simple English.
      </p>

      <textarea
        id="scam-message-input"
        aria-describedby="scam-input-hint scam-input-count"
        rows={5}
        maxLength={MAX_TEXT_LENGTH}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste the SMS, WhatsApp text, email, or what the caller is telling you..."
        className="w-full rounded-[12px] border border-[#24314F] bg-[#0B1220] p-3.5 text-base leading-relaxed text-[#F1F5F9] placeholder:text-[#94A3B8]/70 disabled:opacity-60"
      />

      <p
        id="scam-input-count"
        className={`text-right text-xs ${
          remaining < 200 ? "font-semibold text-[#F59E0B]" : "text-[#94A3B8]"
        }`}
      >
        {value.length.toLocaleString()} / {MAX_TEXT_LENGTH.toLocaleString()}{" "}
        characters
      </p>
    </div>
  );
}
