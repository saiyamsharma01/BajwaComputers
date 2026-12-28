import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { CartProvider } from "@/components/CartContext";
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
  variable: "--font-serif-display",
  display: "swap",
});

export const dynamic = "force-dynamic";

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
    "--brand-primary": sanitizeHexColor(c?.primary, "#0f2a47"),
    "--brand-primary-hover": sanitizeHexColor(c?.primary_hover, "#173c63"),
    "--brand-accent": sanitizeHexColor(c?.accent, "#d97706"),
    "--brand-accent-hover": sanitizeHexColor(c?.accent_hover, "#b45309"),
    "--brand-surface": sanitizeHexColor(c?.surface, "#f8fafc"),
    "--brand-ink": sanitizeHexColor(c?.ink, "#0f172a"),
  } as React.CSSProperties;

  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${instrumentSerif.variable}`}
      style={cssVars}
    >
      <body className="min-h-screen antialiased">
        <a
          href="#main-content"
          className="visually-hidden focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
