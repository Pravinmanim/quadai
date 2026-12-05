"use client";

import { useState } from "react";
import { AnalysisResult } from "@/components/AnalysisResult";
import { EmergencyHelp } from "@/components/EmergencyHelp";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { SafePause } from "@/components/SafePause";
import { SampleScenarios } from "@/components/SampleScenarios";
import { ScamInput } from "@/components/ScamInput";
import {
  ScreenshotUpload,
  type UploadedScreenshot,
} from "@/components/ScreenshotUpload";
import { useAnalyze } from "@/hooks/useAnalyze";
import type { SampleScenario } from "@/lib/samples";
import type { SafePauseAnswers } from "@/lib/types";

const INITIAL_SAFE_PAUSE: SafePauseAnswers = {
  onCallNow: false,
  sharedCredentials: false,
  sentMoney: false,
};

function EmptyResultState() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
      <div
        aria-hidden="true"
        className="flex h-20 w-20 items-center justify-center rounded-[16px] border border-[#24314F] bg-[#16213A] text-[#3B82F6]"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          className="h-10 w-10"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 3l7 3v5c0 5-3.2 8.7-7 10-3.8-1.3-7-5-7-10V6l7-3z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9.5 12.5l1.8 1.8 3.7-4"
          />
        </svg>
      </div>

      <div className="max-w-sm space-y-2">
        <h2 className="text-lg font-bold tracking-tight text-[#F1F5F9]">
          Your safety check will appear here
        </h2>
        <p className="text-sm leading-relaxed text-[#94A3B8]">
          Paste a suspicious message or choose a sample scenario on the left,
          answer the 3 SafePause questions, and tap Check.
        </p>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div role="status" className="space-y-5">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="h-5 w-5 animate-spin rounded-full border-2 border-[#3B82F6] border-t-transparent"
        />
        <p className="text-base font-semibold text-[#F1F5F9]">
          Checking for warning signs…
        </p>
      </div>

      <div aria-hidden="true" className="space-y-3 animate-pulse">
        <div className="h-20 rounded-[16px] bg-[#16213A]" />
        <div className="h-24 rounded-[12px] bg-[#16213A]" />
        <div className="h-24 rounded-[12px] bg-[#16213A]" />
        <div className="h-16 rounded-[12px] bg-[#16213A]" />
      </div>
    </div>
  );
}

export default function Home() {
  const [text, setText] = useState("");
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);
  const [screenshots, setScreenshots] = useState<UploadedScreenshot[]>([]);
  const [safePause, setSafePause] =
    useState<SafePauseAnswers>(INITIAL_SAFE_PAUSE);

  const { loading, result, error, analyze, clearResult, clearError } =
    useAnalyze();

  function handleSelectSample(scenario: SampleScenario) {
    setSelectedSampleId(scenario.id);
    setText(scenario.text);
    setSafePause(scenario.safePause);
    setScreenshots([]);
    clearResult();
  }

  function handleTextChange(next: string) {
    setSelectedSampleId(null);
    setText(next);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await analyze({
      text,
      images: screenshots.map((item) => item.image),
      safePause,
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#0B1220] text-[#F1F5F9]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[12px] focus:bg-[#3B82F6] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>

      <Header />

      <main
        id="main-content"
        className="mx-auto w-full max-w-[1120px] flex-1 space-y-6 px-4 py-6 pb-24 lg:py-8 lg:pb-12"
      >
        <Hero />

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <section
            aria-label="Message safety check form"
            className="ss-card p-5 sm:p-6 lg:col-span-7"
          >
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <SampleScenarios
                onSelect={handleSelectSample}
                selectedId={selectedSampleId}
                disabled={loading}
              />

              <hr className="border-[#24314F]" />

              <SafePause
                value={safePause}
                onChange={setSafePause}
                disabled={loading}
              />

              <hr className="border-[#24314F]" />

              <ScamInput
                value={text}
                onChange={handleTextChange}
                disabled={loading}
              />

              <ScreenshotUpload
                items={screenshots}
                onChange={setScreenshots}
                disabled={loading}
              />

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-[12px] bg-[#2563EB] px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-[#3B82F6] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading && (
                  <span
                    aria-hidden="true"
                    className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
                  />
                )}
                <span>
                  {loading
                    ? "Checking for warning signs…"
                    : "Check message for warning signs"}
                </span>
              </button>
            </form>
          </section>

          <div className="space-y-6 lg:col-span-5">
            <section
              aria-label="Safety check output"
              aria-live="polite"
              className="ss-card p-5 sm:p-6"
            >
              {loading ? (
                <LoadingSkeleton />
              ) : error ? (
                <div
                  role="alert"
                  className="rounded-[12px] border border-[#F59E0B]/60 bg-[#F59E0B]/10 p-4 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path strokeLinecap="round" d="M12 8v5m0 3h.01" />
                    </svg>
                    <p className="text-sm font-medium leading-relaxed text-[#F1F5F9]">
                      {error}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={clearError}
                    className="min-h-12 rounded-[12px] border border-[#24314F] bg-[#16213A] px-4 py-2 text-sm font-semibold text-[#F1F5F9] hover:border-[#3B82F6]"
                  >
                    Try again
                  </button>
                </div>
              ) : result ? (
                <AnalysisResult result={result} />
              ) : (
                <EmptyResultState />
              )}
            </section>

            <EmergencyHelp variant="desktop" />
          </div>
        </div>
      </main>

      <footer className="border-t border-[#24314F] bg-[#0B1220] px-4 py-5 pb-24 lg:pb-5">
        <p className="mx-auto max-w-[1120px] text-center text-xs text-[#94A3B8]">
          ScamShield gives guidance, not guarantees. Always verify through
          official channels.
        </p>
      </footer>

      <EmergencyHelp variant="mobile" />
    </div>
  );
}
