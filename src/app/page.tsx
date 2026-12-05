"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { EmergencyHelp } from "@/components/EmergencyHelp";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { EmptyResultState, LoadingSkeleton } from "@/components/ResultStates";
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

const AnalysisResult = dynamic(
  () => import("@/components/AnalysisResult").then((m) => m.AnalysisResult),
  { ssr: false, loading: () => <LoadingSkeleton /> }
);

const INITIAL_SAFE_PAUSE: SafePauseAnswers = {
  onCallNow: false,
  sharedCredentials: false,
  sentMoney: false,
};

export default function Home() {
  const [text, setText] = useState("");
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);
  const [screenshots, setScreenshots] = useState<UploadedScreenshot[]>([]);
  const [safePause, setSafePause] =
    useState<SafePauseAnswers>(INITIAL_SAFE_PAUSE);

  const {
    loading,
    result,
    error,
    isOffline,
    analyze,
    clearResult,
    clearError,
  } = useAnalyze();

  const handleSelectSample = useCallback(
    (scenario: SampleScenario) => {
      setSelectedSampleId(scenario.id);
      setText(scenario.text);
      setSafePause(scenario.safePause);
      setScreenshots([]);
      clearResult();
    },
    [clearResult]
  );

  const handleTextChange = useCallback((next: string) => {
    setSelectedSampleId(null);
    setText(next);
  }, []);

  const handleSafePauseChange = useCallback((next: SafePauseAnswers) => {
    setSafePause(next);
  }, []);

  const handleScreenshotsChange = useCallback(
    (next: UploadedScreenshot[]) => {
      setScreenshots(next);
    },
    []
  );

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

        {isOffline && (
          <div
            role="status"
            className="rounded-[12px] border border-[#F59E0B]/60 bg-[#F59E0B]/10 p-4 text-sm font-medium text-[#FCD34D]"
          >
            You seem to be offline. Reconnect to run a safety check, or call
            1930 if someone is pressuring you right now.
          </div>
        )}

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
                onChange={handleSafePauseChange}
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
                onChange={handleScreenshotsChange}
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
