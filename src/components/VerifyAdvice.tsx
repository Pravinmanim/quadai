interface VerifyAdviceProps {
  advice: string[];
}

export function VerifyAdvice({ advice }: VerifyAdviceProps) {
  return (
    <section
      aria-labelledby="verify-advice-heading"
      className="ss-raised p-4 space-y-3"
    >
      <h3
        id="verify-advice-heading"
        className="text-lg font-bold tracking-tight text-[#F1F5F9]"
      >
        How to verify
      </h3>

      <ul className="space-y-2.5">
        {advice.map((item, idx) => (
          <li
            key={idx}
            className="flex items-start gap-2.5 text-sm leading-relaxed text-[#F1F5F9]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              className="mt-0.5 h-5 w-5 shrink-0 text-[#22C55E]"
            >
              <circle cx="12" cy="12" r="9" />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.5l2 2 4-4"
              />
            </svg>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
