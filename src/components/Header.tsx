export function Header() {
  return (
    <header className="border-b border-[#24314F] bg-[#0B1220]">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-4 py-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-[#24314F] bg-[#16213A] text-[#3B82F6]"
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
            <p className="text-xl font-bold tracking-tight text-[#F1F5F9]">
              ScamShield
            </p>
            <p className="text-xs sm:text-sm text-[#94A3B8]">
              Pause. Verify. Stay Safe.
            </p>
          </div>
        </div>

        <a
          href="tel:1930"
          className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-500"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-4 w-4 shrink-0"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 5a2 2 0 012-2h3.28a1 1 0 01.95.68l1.4 4.2a1 1 0 01-.47 1.19l-2.1 1.05a11.04 11.04 0 005.52 5.52l1.05-2.1a1 1 0 011.19-.47l4.2 1.4a1 1 0 01.68.95V19a2 2 0 01-2 2h-1C9.72 21 3 14.28 3 6V5z"
            />
          </svg>
          <span>Emergency: 1930</span>
        </a>
      </div>
    </header>
  );
}
