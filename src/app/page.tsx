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

export default function Home() {
  const [text, setText] = useState("");
  const [screenshots, setScreenshots] = useState<UploadedScreenshot[]>([]);
  const [safePause, setSafePause] =
    useState<SafePauseAnswers>(INITIAL_SAFE_PAUSE);

  const { loading, result, error, analyze, clearResult, clearError } =
    useAnalyze();

  function handleSelectSample(scenario: SampleScenario) {
    setText(scenario.text);
    setSafePause(scenario.safePause);
    setScreenshots([]);
    clearResult();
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
    <div className="flex min-h-screen flex-col bg-[#0b1120] text-slate-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-sky-500 focus:px-4 focus:py-2 focus:font-bold focus:text-slate-950"
      >
        Skip to main content
      </a>

      <Header />

      <main
        id="main-content"
        className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6 pb-24"
      >
        <Hero />

        <SampleScenarios onSelect={handleSelectSample} disabled={loading} />

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <SafePause
            value={safePause}
            onChange={setSafePause}
            disabled={loading}
          />

          <ScamInput value={text} onChange={setText} disabled={loading} />

          <ScreenshotUpload
            items={screenshots}
            onChange={setScreenshots}
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading}
            className="min-h-12 w-full rounded-xl bg-sky-500 px-6 py-3.5 text-lg font-extrabold text-slate-950 hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Checking for warning signs…"
              : "Check message for warning signs"}
          </button>
        </form>

        <div aria-live="polite" className="space-y-4">
          {loading && (
            <div
              role="status"
              className="rounded-xl border border-sky-500/60 bg-slate-900 p-4 text-base font-medium text-sky-100"
            >
              Checking for warning signs… (about 10 seconds)
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-amber-400 bg-amber-950/60 p-4 space-y-3"
            >
              <p className="text-base font-semibold text-amber-100">{error}</p>
              <button
                type="button"
                onClick={clearError}
                className="min-h-12 rounded-lg border border-amber-300 bg-slate-900 px-4 py-2 text-sm font-bold text-amber-100 hover:bg-slate-800"
              >
                Try again
              </button>
            </div>
          )}
        </div>

        {result && <AnalysisResult result={result} />}
      </main>

      <EmergencyHelp />
    </div>
  );
}
