import type { Metadata, Viewport } from "next";
import { Anek_Telugu, Gloock, Hanken_Grotesk, Newsreader, Tenali_Ramakrishna } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

// Gloock: Latin display, a heavy high-contrast serif that reads like a letterpress card.
// Tenali Ramakrishna: Telugu display, bold poster strokes. Anek Telugu: reading text in both scripts.
const gloock = Gloock({ weight: "400", subsets: ["latin"], variable: "--font-gloock", display: "swap" });
const tenali = Tenali_Ramakrishna({ weight: "400", subsets: ["latin", "telugu"], variable: "--font-tenali", display: "swap" });
const anek = Anek_Telugu({ subsets: ["latin", "telugu"], variable: "--font-anek", display: "swap" });

// The studio band (same on every design and the showcase).
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // Private invitation: keep it out of search engines.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#8e1a14",
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${gloock.variable} ${tenali.variable} ${anek.variable} ${newsreader.variable} ${hanken.variable} scroll-locked`}>
      <body>
        {children}
      </body>
    </html>
  );
}
