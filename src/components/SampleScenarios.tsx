"use client";

import { SAMPLE_SCENARIOS, type SampleScenario } from "@/lib/samples";

interface SampleScenariosProps {
  onSelect: (scenario: SampleScenario) => void;
  selectedId?: string | null;
  disabled?: boolean;
}

export function SampleScenarios({
  onSelect,
  selectedId,
  disabled,
}: SampleScenariosProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-[#F1F5F9]">
          Try a sample scenario
        </p>
        <span className="text-xs text-[#94A3B8]">Tap to fill</span>
      </div>

      <div
        role="region"
        aria-label="Sample scam and safe scenarios"
        className="flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0"
      >
        {SAMPLE_SCENARIOS.map((scenario) => {
          const isSelected = selectedId === scenario.id;
          return (
            <button
              key={scenario.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(scenario)}
              className={`min-h-12 shrink-0 rounded-[12px] border px-3.5 py-2 text-left text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                isSelected
                  ? "border-[#3B82F6] bg-[#3B82F6]/15 text-[#F1F5F9]"
                  : "border-[#24314F] bg-[#16213A] text-[#F1F5F9] hover:border-[#3B82F6]/70 hover:bg-[#1C2A49]"
              }`}
            >
              {scenario.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
