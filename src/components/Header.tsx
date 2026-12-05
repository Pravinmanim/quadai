export function Header() {
  return (
    <header className="border-b border-slate-700 bg-slate-950">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-sky-400/50 bg-slate-900 text-sky-300"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="h-6 w-6"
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
          </span>
          <div>
            <p className="text-xl font-bold tracking-tight text-slate-50">
              ScamShield
            </p>
            <p className="text-sm text-slate-300">
              Pause. Verify. Stay Safe.
            </p>
          </div>
        </div>

        <a
          href="#emergency-help"
          className="inline-flex min-h-12 items-center rounded-lg border border-red-400/70 bg-red-950 px-3.5 py-2 text-sm font-semibold text-red-100 hover:bg-red-900"
        >
          Helpline 1930
        </a>
      </div>
    </header>
  );
}
