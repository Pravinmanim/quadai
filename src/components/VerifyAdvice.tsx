interface VerifyAdviceProps {
  advice: string[];
}

export function VerifyAdvice({ advice }: VerifyAdviceProps) {
  return (
    <section
      aria-labelledby="verify-advice-heading"
      className="rounded-xl border border-slate-700 bg-slate-950 p-4 space-y-2.5"
    >
      <h3
        id="verify-advice-heading"
        className="text-xl font-bold text-slate-50"
      >
        How to verify safely
      </h3>

      <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-200">
        {advice.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
