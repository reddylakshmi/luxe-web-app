// Path: /Users/lmotati/workspace/Luxe/app/layout.tsx
// Layer: app
// Depends on: /Users/lmotati/workspace/Luxe/middleware.ts (x-nonce), /Users/lmotati/workspace/Luxe/src/ui/providers/AppProviders.tsx
import "./globals.css";

import type { Metadata } from "next";
import Script from "next/script";
import { Cormorant_Garamond, DM_Mono, DM_Sans } from "next/font/google";
import { cookies, headers } from "next/headers";
import { Partytown } from "@builder.io/partytown/react";

import { AppProviders } from "@/ui/providers/AppProviders";
import { SiteNav } from "@/ui/organisms/SiteNav";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
  weight: ["300", "500"]
});

const sans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
  weight: ["300", "400", "500"]
});

const mono = DM_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
  weight: ["400"]
});

export const metadata: Metadata = {
  title: "Luxe Commerce",
  description: "Enterprise-grade e-commerce frontend baseline"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const h = headers();
  const nonce = h.get("X-Nonce") ?? h.get("x-nonce") ?? undefined;
  const consentCookie = cookies().get("luxe_consent")?.value ?? null;
  const consent = (() => {
    if (!consentCookie) return { analytics: false };
    try {
      const parsed = JSON.parse(consentCookie) as { analytics?: boolean };
      return { analytics: Boolean(parsed.analytics) };
    } catch {
      return { analytics: false };
    }
  })();

  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <AppProviders nonce={nonce}>
          <SiteNav />
          {children}
        </AppProviders>

        {consent.analytics ? (
          <>
            <Partytown forward={["dataLayer.push"]} debug={false} />
            <Script
              nonce={nonce}
              type="text/partytown"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  window.dataLayer.push({ event: 'pageview' });
                `
              }}
            />
          </>
        ) : null}
      </body>
    </html>
  );
}
