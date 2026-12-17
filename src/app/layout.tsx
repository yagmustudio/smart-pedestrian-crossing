import type { Metadata, Viewport } from "next";
import {
  Atkinson_Hyperlegible_Mono,
  Atkinson_Hyperlegible_Next,
  Overpass,
} from "next/font/google";
import type { ReactNode } from "react";
import { OverflowGuard } from "@/components/layout/OverflowGuard";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SkipLink } from "@/components/layout/SkipLink";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { TransitionProvider } from "@/components/providers/TransitionProvider";
import { site } from "@/content/site";
import "./globals.css";

// `subsets` only chooses which files are PRELOADED (see findFontFilesInCss in next/font):
// every @font-face, including latin-ext with the Turkish letters (ğ ş ı İ ö ü ç), is still
// emitted and loads on demand through its unicode-range. Preloading latin alone keeps the
// first paint lighter on mobile.
const overpass = Overpass({
  subsets: ["latin"],
  variable: "--font-overpass",
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-atkinson",
  display: "swap",
  adjustFontFallback: false,
});

const atkinsonMono = Atkinson_Hyperlegible_Mono({
  subsets: ["latin"],
  variable: "--font-atkinson-mono",
  display: "swap",
  adjustFontFallback: false,
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.team.name }],
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.name,
    description: site.description,
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#202326",
  colorScheme: "dark",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
};

/** Without JavaScript, every reveal starts visible. */
const NO_JS_CSS =
  "[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${overpass.variable} ${atkinson.variable} ${atkinsonMono.variable}`}
    >
      <head>
        <noscript>
          <style>{NO_JS_CSS}</style>
        </noscript>
      </head>
      <body>
        <MotionProvider>
          <SmoothScroll>
            <TransitionProvider>
              <SkipLink />
              <SiteHeader />
              <div className="overflow-x-guard">
                <main id="main">{children}</main>
                <SiteFooter />
              </div>
              {process.env.NODE_ENV === "development" ? (
                <OverflowGuard />
              ) : null}
            </TransitionProvider>
          </SmoothScroll>
        </MotionProvider>
      </body>
    </html>
  );
}
