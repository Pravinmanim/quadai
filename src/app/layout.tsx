import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ScamShield — Pause. Verify. Stay Safe.",
  description:
    "Spot digital arrest and authority impersonation scams before money or data is lost.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#0B1220] text-[#F1F5F9]">
        {children}
      </body>
    </html>
  );
}
