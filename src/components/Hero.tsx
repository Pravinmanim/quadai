export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="space-y-4">
      <div className="space-y-2">
        <h1
          id="hero-heading"
          className="text-2xl font-bold leading-snug text-slate-50 sm:text-3xl"
        >
          Before you trust that message, check it.
        </h1>
        <p className="text-base leading-relaxed text-slate-300">
          Scammers rush you and tell you not to talk to anyone. Take 15 seconds
          to pause, check the warning signs, and see your safest next steps.
        </p>
      </div>

      <ol className="grid gap-3 sm:grid-cols-3" aria-label="How ScamShield works">
        <li className="rounded-lg border border-slate-700 bg-slate-900 p-3.5">
          <p className="text-sm font-bold text-sky-300">1. Paste or upload</p>
          <p className="mt-1 text-sm text-slate-200">
            Paste the message or add up to 2 screenshots.
          </p>
        </li>
        <li className="rounded-lg border border-slate-700 bg-slate-900 p-3.5">
          <p className="text-sm font-bold text-sky-300">
            2. Answer 3 questions
          </p>
          <p className="mt-1 text-sm text-slate-200">
            Tell us if you are on a call or shared anything yet.
          </p>
        </li>
        <li className="rounded-lg border border-slate-700 bg-slate-900 p-3.5">
          <p className="text-sm font-bold text-sky-300">3. Get safe steps</p>
          <p className="mt-1 text-sm text-slate-200">
            Follow clear steps and alert a family member if needed.
          </p>
        </li>
      </ol>
    </section>
  );
}
