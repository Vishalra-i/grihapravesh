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

// Site text and banners are edited in the admin panel, so the layout must render per request.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://grihapravesh.site"),
    title: { default: settings.seoTitle, template: "%s | Griha Pravesh" },
    description: settings.seoDescription,
    applicationName: "Griha Pravesh",
    category: "home improvement",
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "Griha Pravesh",
      title: settings.seoTitle,
      description: settings.seoDescription,
      url: "/",
    },
    twitter: { card: "summary_large_image", title: settings.seoTitle, description: settings.seoDescription },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${montserrat.variable} ${manrope.variable}`}>
      <body className="bg-ivory font-body text-charcoal antialiased">
        {children}
      </body>
    </html>
  );
}
