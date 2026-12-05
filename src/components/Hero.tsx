export function Hero() {
  const steps = [
    { num: 1, text: "Paste or upload" },
    { num: 2, text: "Answer 3 questions" },
    { num: 3, text: "Get safe steps" },
  ];

  return (
    <section
      aria-labelledby="hero-heading"
      className="ss-hero-surface p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-2">
        <h1
          id="hero-heading"
          className="text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-4xl"
        >
          Before you trust that message, check it.
        </h1>
        <p className="text-base text-[#94A3B8] sm:text-lg">
          Spot digital arrest, fake police, and urgent payment scams in seconds.
        </p>
      </div>

      <ol
        aria-label="How ScamShield works"
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
      >
        {steps.map((step, index) => (
          <li key={step.num} className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#3B82F6]/50 bg-[#16213A] text-sm font-bold text-[#93C5FD]">
              {step.num}
            </span>
            <span className="text-sm font-medium text-[#F1F5F9] sm:text-base">
              {step.text}
            </span>
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="hidden text-[#94A3B8] sm:inline sm:pl-2"
              >
                →
              </span>
            )}
          </li>
        ))}
      </ol>

      <p className="flex items-center gap-2 text-xs font-medium text-[#94A3B8] sm:text-sm">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className="h-4 w-4 shrink-0 text-[#3B82F6]"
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
        <span>Private: nothing you submit is stored.</span>
      </p>
    </section>
  );
}
