"use client";

import { SAMPLE_SCENARIOS, type SampleScenario } from "@/lib/samples";

interface SampleScenariosProps {
  onSelect: (scenario: SampleScenario) => void;
  disabled?: boolean;
}

export function SampleScenarios({ onSelect, disabled }: SampleScenariosProps) {
  return (
    <section
      aria-labelledby="samples-heading"
      className="rounded-xl border border-slate-700 bg-slate-900 p-4 space-y-3"
    >
      <div>
        <h2
          id="samples-heading"
          className="text-base font-semibold text-slate-100"
        >
          Try a sample message
        </h2>
        <p className="text-sm text-slate-300">
          Tap any example to fill the form and test how ScamShield responds.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SAMPLE_SCENARIOS.map((scenario) => (
          <button
            key={scenario.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(scenario)}
            className="min-h-12 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-left text-sm font-medium text-slate-100 hover:border-sky-400 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="block font-semibold">{scenario.label}</span>
            <span className="block text-xs text-slate-300">
              {scenario.shortHint}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
