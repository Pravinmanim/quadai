interface EmergencyHelpProps {
  variant?: "mobile" | "desktop";
}

export function EmergencyHelp({ variant = "desktop" }: EmergencyHelpProps) {
  if (variant === "mobile") {
    return (
      <aside
        aria-label="Emergency Cybercrime Helpline"
        className="sticky bottom-0 z-20 border-t border-[#24314F] bg-[#0B1220] px-4 py-3 lg:hidden"
      >
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#FCA5A5]">
              Emergency help (24x7)
            </p>
            <p className="truncate text-[11px] text-[#94A3B8]">
              India Cybercrime Helpline
            </p>
          </div>

          <div className="flex shrink-0 gap-2">
            <a
              href="tel:1930"
              className="inline-flex min-h-12 items-center gap-1.5 rounded-[12px] bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-500"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="h-4 w-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.95.68l1.4 4.2a1 1 0 01-.47 1.19l-2.1 1.05a11.04 11.04 0 005.52 5.52l1.05-2.1a1 1 0 011.19-.47l4.2 1.4a1 1 0 01.68.95V19a2 2 0 01-2 2h-1C9.72 21 3 14.28 3 6V5z"
                />
              </svg>
              <span>Call 1930</span>
            </a>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center rounded-[12px] border border-[#24314F] bg-[#16213A] px-3 py-2 text-xs font-semibold text-[#F1F5F9] hover:border-[#3B82F6]"
            >
              cybercrime.gov.in
            </a>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Emergency Cybercrime Helpline"
      className="ss-card hidden p-5 space-y-3 lg:block"
    >
      <div className="space-y-1">
        <p className="text-base font-bold text-[#FCA5A5]">
          Need immediate help?
        </p>
        <p className="text-xs leading-relaxed text-[#94A3B8]">
          If you already sent money or feel threatened, contact India&apos;s
          official 24x7 Cybercrime Helpline right away.
        </p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <a
          href="tel:1930"
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-[12px] bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-500"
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
          <span>Call 1930</span>
        </a>
        <a
          href="https://cybercrime.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 flex-1 items-center justify-center rounded-[12px] border border-[#24314F] bg-[#16213A] px-4 py-2.5 text-sm font-semibold text-[#F1F5F9] transition-colors hover:border-[#3B82F6]"
        >
          Report at cybercrime.gov.in
        </a>
      </div>
    </aside>
  );
}
