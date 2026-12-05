export function EmergencyHelp() {
  return (
    <aside
      id="emergency-help"
      aria-label="Emergency Cybercrime Helpline"
      className="sticky bottom-0 z-20 border-t border-red-400/60 bg-slate-950 px-4 py-3"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-red-200">
            Lost money or in danger right now?
          </p>
          <p className="text-xs text-slate-300">
            Official India Cybercrime Helpline — free, 24x7 support.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="tel:1930"
            className="inline-flex min-h-12 items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-500"
          >
            Call 1930
          </a>
          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-slate-500 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-700"
          >
            cybercrime.gov.in
          </a>
        </div>
      </div>
    </aside>
  );
}
