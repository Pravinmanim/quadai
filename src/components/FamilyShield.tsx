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
      className="rounded-xl border border-sky-500/60 bg-slate-950 p-4 space-y-3"
    >
      <div>
        <h3
          id="family-shield-heading"
          className="text-xl font-bold text-slate-50"
        >
          Family Shield — Don&apos;t face this alone
        </h3>
        <p className="text-sm text-slate-300">
          Review this alert and send it to someone you trust. Nothing is ever
          sent automatically, and no OTPs or message text are included.
        </p>
      </div>

      <p className="rounded-lg border border-slate-700 bg-slate-900 p-3 text-sm leading-relaxed text-slate-100">
        {message}
      </p>

      <div className="flex flex-wrap gap-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center justify-center rounded-lg bg-emerald-600 px-5 py-2.5 text-base font-bold text-white hover:bg-emerald-500"
        >
          Share on WhatsApp
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="min-h-12 rounded-lg border border-slate-600 bg-slate-800 px-4 py-2.5 text-base font-semibold text-slate-100 hover:bg-slate-700"
        >
          {copied ? "Copied alert" : "Copy alert"}
        </button>
      </div>
    </section>
  );
}
