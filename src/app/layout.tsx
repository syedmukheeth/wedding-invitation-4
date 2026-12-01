import type { Metadata, Viewport } from "next";
import { Anek_Telugu, Hanken_Grotesk, Newsreader, Ramaraja } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

// Ramaraja: Telugu and Latin display (names, headings). Anek Telugu: reading text in both scripts.
const ramaraja = Ramaraja({ weight: "400", subsets: ["latin", "telugu"], variable: "--font-ramaraja", display: "swap" });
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
  themeColor: "#7a1d14",
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${ramaraja.variable} ${anek.variable} ${newsreader.variable} ${hanken.variable} scroll-locked`}>
      <body>
        {children}
      </body>
    </html>
  );
}
