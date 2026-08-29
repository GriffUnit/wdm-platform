import type { Metadata } from "next";
import localFont from "next/font/local";
import { Providers } from "@/components/providers";
import "./globals.css";

const display = localFont({
  src: [
    { path: "./fonts/cormorant-garamond.woff2", style: "normal", weight: "300 700" },
    { path: "./fonts/cormorant-garamond-italic.woff2", style: "italic", weight: "300 700" },
  ],
  variable: "--font-display",
  display: "swap",
});
const sans = localFont({
  src: "./fonts/manrope.woff2",
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "WDM — Word Discipleship Movement", template: "%s | WDM" },
  description: "Biblical teaching, conversations, and resources for a life rooted in Christ.",
  applicationName: "WDM",
  authors: [{ name: "Word Discipleship Movement" }],
  creator: "Word Discipleship Movement",
  publisher: "Word Discipleship Movement",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "WDM — Word Discipleship Movement",
    title: "Rooted in the Word. Formed as Disciples.",
    description: "Biblical teaching, conversations, and resources to help believers know Christ, grow in His Word, and live as His disciples.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "WDM — Rooted in the Word. Formed as Disciples." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rooted in the Word. Formed as Disciples.",
    description: "Biblical teaching, conversations, and resources for a life rooted in Christ.",
    images: ["/og.png"],
  },
  category: "religion and spirituality",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body className={`${display.variable} ${sans.variable}`}>
        <a className="skip-link" href="#main">Skip to content</a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
