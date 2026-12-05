"use client";

import { useState } from "react";
import { buildWhatsAppShareUrl } from "@/lib/familyMessage";

interface FamilyShieldProps {
  message: string;
}

export function FamilyShield({ message }: FamilyShieldProps) {
  const [copied, setCopied] = useState(false);
  const whatsappUrl = buildWhatsAppShareUrl(message);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      aria-labelledby="family-shield-heading"
      className="ss-raised p-4 space-y-3"
    >
      <div className="space-y-1">
        <h3
          id="family-shield-heading"
          className="text-base font-bold tracking-tight text-[#F1F5F9]"
        >
          Family Shield — Alert someone you trust
        </h3>
        <p className="text-xs text-[#94A3B8]">
          Never sends automatically. No OTPs, account numbers, or raw message
          text are included.
        </p>
      </div>

      <p className="rounded-[8px] border border-[#24314F] bg-[#0B1220] p-3 text-xs leading-relaxed text-[#F1F5F9]">
        {message}
      </p>

      <div className="flex flex-wrap gap-2.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-[12px] bg-green-700 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-green-600"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-4 w-4 shrink-0"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7M16 6l-4-4m0 0L8 6m4-4v13"
            />
          </svg>
          <span>Share on WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="min-h-12 rounded-[12px] border border-[#24314F] bg-[#0B1220] px-4 py-2.5 text-sm font-semibold text-[#F1F5F9] hover:border-[#3B82F6]"
        >
          {copied ? "Copied" : "Copy text"}
        </button>
      </div>
    </section>
  );
}
