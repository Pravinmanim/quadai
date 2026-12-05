import Link from "next/link";
import { EmergencyHelp } from "@/components/EmergencyHelp";
import { Header } from "@/components/Header";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B1220] text-[#F1F5F9]">
      <Header />

      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col justify-center gap-6 px-4 py-10">
        <section className="ss-card mx-auto w-full max-w-xl p-6 space-y-4">
          <h1 className="text-2xl font-bold tracking-tight text-[#F1F5F9]">
            Page not found
          </h1>
          <p className="text-base leading-relaxed text-[#94A3B8]">
            We could not find that page. Return to ScamShield to check a
            suspicious message or screenshot.
          </p>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center rounded-[12px] bg-[#2563EB] px-5 py-2.5 text-base font-bold text-white hover:bg-[#3B82F6]"
          >
            Go to ScamShield checker
          </Link>
        </section>

        <div className="mx-auto w-full max-w-xl">
          <EmergencyHelp variant="desktop" />
        </div>
      </main>

      <EmergencyHelp variant="mobile" />
    </div>
  );
}
