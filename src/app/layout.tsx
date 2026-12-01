import type { Metadata, Viewport } from "next";
import { Anek_Telugu, Gurajada, Kalam, Ramaraja } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

// Ramaraja: Telugu and Latin display (names, headings). Anek Telugu: reading text in both scripts.
const ramaraja = Ramaraja({ weight: "400", subsets: ["latin", "telugu"], variable: "--font-ramaraja", display: "swap" });
const anek = Anek_Telugu({ subsets: ["latin", "telugu"], variable: "--font-anek", display: "swap" });

// The family's hand: Kalam for Latin, Gurajada for Telugu.
const kalam = Kalam({ subsets: ["latin"], weight: "400", variable: "--font-kalam", display: "swap" });
const gurajada = Gurajada({ subsets: ["telugu"], weight: "400", variable: "--font-gurajada", display: "swap" });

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
    <html lang="en" className={`${ramaraja.variable} ${anek.variable} ${kalam.variable} ${gurajada.variable} scroll-locked`}>
      <body>
        {children}
        <noscript>
          <style>{".cue,.write{animation:none!important}"}</style>
        </noscript>
      </body>
    </html>
  );
}
