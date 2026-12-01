import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter_Tight } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { SEQUENCE, framePath } from "@/config/sequence";
import { site } from "@/config/site";

const interTight = Inter_Tight({ subsets: ["latin", "latin-ext"], variable: "--font-inter-tight", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  title: `${site.brand} — ${site.hero.tagline}`,
  description: `${site.brand}: ${site.hero.sub}.`,
};

export const viewport: Viewport = {
  themeColor: SEQUENCE.fallbackBg,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const bp = SEQUENCE.mobileBreakpoint;
  return (
    <html lang="tr" className={`${interTight.variable} ${geistMono.variable}`}>
      <head>
        {/* First frame is fetched before JS runs so it can be drawn immediately. */}
        <link rel="preload" as="image" href={framePath("mobile", 0)} media={`(max-width: ${bp - 1}px)`} fetchPriority="high" />
        <link rel="preload" as="image" href={framePath("desktop", 0)} media={`(min-width: ${bp}px)`} fetchPriority="high" />
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
