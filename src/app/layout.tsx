import type { Metadata } from "next";
import { Manrope, Montserrat } from "next/font/google";
import "./globals.css";
import { getSiteSettings } from "@/lib/queries/content";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://grihapravesh.site").replace(/\/$/, "");
  return {
    metadataBase: new URL(siteUrl),
    title: { default: settings.seoTitle, template: "%s | Griha Pravesh" },
    description: settings.seoDescription,
    keywords: [
      "Griha Pravesh",
      "tiles showroom",
      "floor tiles",
      "wall tiles",
      "vitrified tiles",
      "granite",
      "marble and stone surfaces",
      "bathroom tiles",
      "kitchen tiles",
      "premium home surfaces",
    ],
    applicationName: "Griha Pravesh",
    category: "home improvement",
    alternates: { canonical: "/" },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "Griha Pravesh",
      title: settings.seoTitle,
      description: settings.seoDescription,
      url: siteUrl,
      images: settings.heroImageUrl ? [{ url: settings.heroImageUrl, alt: "Premium tiles, granite and interior surfaces by Griha Pravesh" }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seoTitle,
      description: settings.seoDescription,
      images: settings.heroImageUrl ? [settings.heroImageUrl] : undefined,
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://grihapravesh.site").replace(/\/$/, "");
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Griha Pravesh",
    url: siteUrl,
    description: "Tiles, granite and premium surface collections for residential and commercial spaces.",
  };

  return (
    <html lang="en-IN" className={`${montserrat.variable} ${manrope.variable}`}>
      <body className="bg-ivory font-body text-charcoal antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c") }} />
        {children}
      </body>
    </html>
  );
}
