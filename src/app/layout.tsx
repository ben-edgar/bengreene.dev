import type { Metadata, Viewport } from "next";
import { Caveat, Instrument_Sans, Instrument_Serif } from "next/font/google";
import { SITE_CANONICAL_URL } from "@/lib/constants";
import "./globals.css";
import { Analytics } from "@/components/Analytics";
import { JsonLd } from "@/components/JsonLd";
import { SiteFooter } from "@/components/SiteFooter";
import { pageMetadata, SITE_SCHEMA } from "@/lib/seo";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  display: "swap",
});

// The display face inside the apps, so the site and the screenshots match.
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

// The apps' handwriting, kept to polaroid captions.
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: "600",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#15303a",
};

const TITLE = "Ben Greene – Engineering Leader and Maker of DadTrack & MomTrack";
const DESCRIPTION =
  "Ben Greene is an engineering leader and the dad behind DadTrack and MomTrack, free parenting journal apps, and Huebreaker, a game written by local AI models.";

export const metadata: Metadata = {
  ...pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/' }),
  applicationName: 'Ben Greene',
  authors: [{ name: 'Ben Greene', url: SITE_CANONICAL_URL }],
  creator: 'Ben Greene',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png' },
    ],
    apple: [{ url: '/apple-icon.png', type: 'image/png' }],
    shortcut: ['/favicon.ico'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The font variables go on <html> because Tailwind resolves --font-sans there.
    <html
      lang="en"
      className={`${instrumentSans.variable} ${instrumentSerif.variable} ${caveat.variable}`}
    >
      <body className="antialiased">
        <JsonLd data={SITE_SCHEMA} />
        {/* Before page content on purpose: effects fire in tree order, and /get needs
            window.gtag to exist by the time its own effect runs. */}
        <Analytics />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
