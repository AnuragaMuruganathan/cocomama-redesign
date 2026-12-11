import type { Metadata, Viewport } from "next";
import { Almendra } from "next/font/google";
import { preload } from "react-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollMotion from "@/components/ScrollMotion";
import "./globals.css";

// Almendra: the closest web font to the calligraphic roman letters of the Cocomama logo.
const almendra = Almendra({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal"],
  variable: "--font-almendra",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://cocomama.id"),
  title: { default: "Cocomama | Natural Skincare, Massage & Yoga in Labuan Bajo", template: "%s | Cocomama Labuan Bajo" },
  description:
    "Natural, reef-safe skincare and signature spa treatments in Labuan Bajo, Komodo. Massage, yin yoga and our own coconut-based products at our Airport Spa and Harbor Spa.",
  openGraph: { type: "website", siteName: "Cocomama", images: ["/img/hero-banner-sm.webp"] },
};

export const viewport: Viewport = { themeColor: "#f6ecdc" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // The paper texture is the first big paint on most pages, but it lives in CSS,
  // so the browser would only find it after the stylesheet: announce it up front.
  preload("/img/paper-sm.webp", { as: "image", fetchPriority: "high" });
  return (
    <html lang="en" className={almendra.variable} suppressHydrationWarning>
      <head>
        {/* Marks JavaScript as available before the first paint, so motion-only layouts never jump. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <noscript>
          <style>{`.kh .w > span { transform: none !important; }`}</style>
        </noscript>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <ScrollMotion />
      </body>
    </html>
  );
}
