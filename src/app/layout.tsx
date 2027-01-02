import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Caveat,
  DM_Sans,
  JetBrains_Mono,
} from "next/font/google";
import { CartProvider } from "@/components/CartContext";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { getSiteSettings } from "@/lib/db/queries";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display-retro",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body-retro",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-script-retro",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-index",
  display: "swap",
});

export const revalidate = 300;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#14706B",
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
          url: "/images/bajwa-storefront.jpg",
          width: 1600,
          height: 1200,
          alt: `${settings.brand_name} in Batala`,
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
  void settings;

  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${dmSans.variable} ${caveat.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased">
        <a
          href="#main-content"
          className="visually-hidden focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:border-2 focus:border-ink focus:bg-mustard focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-ink"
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
