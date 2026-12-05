"use client";

import { EmergencyHelp } from "@/components/EmergencyHelp";
import { Header } from "@/components/Header";

interface ErrorPageProps {
  reset: () => void;
}

export default function GlobalError({ reset }: ErrorPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B1220] text-[#F1F5F9]">
      <Header />

      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col justify-center gap-6 px-4 py-10">
        <section
          role="alert"
          className="ss-card mx-auto w-full max-w-xl p-6 space-y-4"
        >
          <h1 className="text-2xl font-bold tracking-tight text-[#F1F5F9]">
            Something went wrong
          </h1>
          <p className="text-base leading-relaxed text-[#94A3B8]">
            We hit an unexpected issue loading this page. If someone is rushing
            you on a call or asking for money, hang up right now and verify with
            someone you trust.
          </p>
          <button
            type="button"
            onClick={reset}
            className="min-h-12 rounded-[12px] bg-[#2563EB] px-5 py-2.5 text-base font-bold text-white hover:bg-[#3B82F6]"
          >
            Try again
          </button>
        </section>

        <div className="mx-auto w-full max-w-xl">
          <EmergencyHelp variant="desktop" />
        </div>
      </main>

      <EmergencyHelp variant="mobile" />
    </div>
  );
}
