import type { Metadata, Viewport } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { CartProvider } from "@/components/CartContext";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { getSiteSettings } from "@/lib/db/queries";
import { sanitizeHexColor } from "@/lib/utils";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-index",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#04152d",
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl =
    settings.domain_url ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.bajwacomputers.in";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: `${settings.brand_name}${settings.tagline ? ` — ${settings.tagline}` : ""}`,
      template:
        settings.seo_defaults?.title_template || `%s | ${settings.brand_name}`,
    },
    description:
      settings.seo_defaults?.default_description || settings.tagline || undefined,
    icons: settings.favicon_url ? { icon: settings.favicon_url } : undefined,
    openGraph: {
      type: "website",
      siteName: settings.brand_name,
      title: settings.brand_name,
      description:
        settings.seo_defaults?.default_description || settings.tagline || undefined,
      url: baseUrl,
      images: [
        {
          url: "/images/bajwa-storefront-v2.jpg",
          width: 1672,
          height: 941,
          alt: `${settings.brand_name} storefront in Batala`,
        },
      ],
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  const c = settings.theme_colors;
  const cssVars = {
    "--brand-primary": sanitizeHexColor(c?.primary, "#04152d"),
    "--brand-primary-hover": sanitizeHexColor(c?.primary_hover, "#0b3d78"),
    "--brand-accent": sanitizeHexColor(c?.accent, "#1565d8"),
    "--brand-accent-hover": sanitizeHexColor(c?.accent_hover, "#0e4fb0"),
    "--brand-surface": sanitizeHexColor(c?.surface, "#f0f5fc"),
    "--brand-ink": sanitizeHexColor(c?.ink, "#07162a"),
  } as React.CSSProperties;

  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
      style={cssVars}
    >
      <body className="min-h-screen antialiased">
        <a
          href="#main-content"
          className="visually-hidden focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <CartProvider>
          <SmoothScrollProvider />
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
