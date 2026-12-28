import type { Metadata } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import { CornerWeb } from "@/components/WebArt";
import { SoundToggle } from "@/components/SoundToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { themeScript } from "@/lib/theme";
import { DEFAULT_SHARE_IMAGE } from "@/lib/seo";
import { CodeCopyButtonInitializer } from "@/components/mdx/CodeCopyButtonInitializer";
import { MermaidInitializer } from "@/components/mdx/MermaidInitializer";
import { TelemetryPageviews } from "@/components/TelemetryPageviews";
import "./globals.css";

const firaCode = localFont({
  src: "./fonts/FiraCode.woff2",
  variable: "--font-fira",
  weight: "300 700",
  display: "swap",
  preload: false,
  fallback: ["monospace"],
});

const literata = localFont({
  src: "./fonts/Literata.woff2",
  weight: "200 900",
  style: "normal",
  variable: "--font-literata",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  fallback: ["Georgia", "serif"],
  declarations: [{ prop: "font-family", value: "literata" }],
});

// Shares the literata family so italics join it, but loads only where a page uses italics.
const literataItalic = localFont({
  src: "./fonts/Literata-Italic.woff2",
  weight: "200 900",
  style: "italic",
  variable: "--font-literata-italic",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "font-family", value: "literata" }],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.atharvdange.com"),
  title: {
    default: "Atharv Dange - Full Stack Engineer",
    template: "%s | Atharv Dange",
  },
  description:
    "Full Stack Engineer and React Native developer shipping production web and mobile apps, developer tools and backend systems.",
  keywords: [
    "Atharv Dange",
    "Full Stack Engineer",
    "Software Engineer",
    "Pune",
    "Next.js Developer",
    "TypeScript Developer",
    "React Native Developer",
    "API Designer",
  ],
  authors: [{ name: "Atharv Dange", url: "https://www.atharvdange.com" }],
  creator: "Atharv Dange",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.atharvdange.com",
    siteName: "Atharv Dange Portfolio",
    title: "Atharv Dange - Full Stack Engineer",
    description:
      "Full Stack Engineer and React Native developer shipping production web and mobile apps, developer tools and backend systems.",
    images: [DEFAULT_SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Atharv Dange - Full Stack Engineer",
    description:
      "Full Stack Engineer and React Native developer shipping production web and mobile apps, developer tools and backend systems.",
    images: [DEFAULT_SHARE_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    other: {
      "msvalidate.01": "B15413007FBC5BBBEE8CD6BA6A9E45F7",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      data-mode="dark"
      className={`${firaCode.variable} ${literata.variable} ${literataItalic.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Script
          strategy="lazyOnload"
          src="https://usetelemetry.hogyoku.cloud/analytics.js"
          data-tenant-id="cmqtvwrh10000fmgp1ckimoal"
          data-api-key="tlv_1_8O_3O7srBQ84NJC76yg9ORbm59V_F1hP3__rdg0xPRM"
        />
      </head>
      <body className="antialiased min-h-screen flex flex-col">
        <CodeCopyButtonInitializer />
        <MermaidInitializer />
        <TelemetryPageviews />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-surface focus:border focus:border-border focus:text-fg focus:text-sm focus:rounded"
        >
          Skip to content
        </a>
        <main
          id="main-content"
          className="max-w-[760px] w-full mx-auto px-5 py-10 sm:py-14 flex-1"
        >
          {children}
        </main>
        <CornerWeb />
        <Footer />
        <div className="chrome-toggles">
          <SoundToggle />
          <ThemeToggle />
        </div>
      </body>
    </html>
  );
}
