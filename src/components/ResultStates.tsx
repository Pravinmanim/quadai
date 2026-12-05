export function EmptyResultState() {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
      <div
        aria-hidden="true"
        className="flex h-20 w-20 items-center justify-center rounded-[16px] border border-[#24314F] bg-[#16213A] text-[#3B82F6]"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          className="h-10 w-10"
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
      </div>

      <div className="max-w-sm space-y-2">
        <h2 className="text-lg font-bold tracking-tight text-[#F1F5F9]">
          Your safety check will appear here
        </h2>
        <p className="text-sm leading-relaxed text-[#94A3B8]">
          Paste a suspicious message or choose a sample scenario on the left,
          answer the 3 SafePause questions, and tap Check.
        </p>
      </div>
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div role="status" className="space-y-5">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="h-5 w-5 animate-spin rounded-full border-2 border-[#3B82F6] border-t-transparent"
        />
        <p className="text-base font-semibold text-[#F1F5F9]">
          Checking for warning signs…
        </p>
      </div>

      <div aria-hidden="true" className="space-y-3 animate-pulse">
        <div className="h-20 rounded-[16px] bg-[#16213A]" />
        <div className="h-24 rounded-[12px] bg-[#16213A]" />
        <div className="h-24 rounded-[12px] bg-[#16213A]" />
        <div className="h-16 rounded-[12px] bg-[#16213A]" />
      </div>
    </div>
  );
}
