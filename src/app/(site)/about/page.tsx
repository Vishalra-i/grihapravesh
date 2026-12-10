import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/queries/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "About Us", description: "The story behind Griha Pravesh." };

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const paragraphs = settings.aboutBody.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <main className="px-6 py-16 md:px-14">
      <div className="mx-auto max-w-3xl">
        <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">ABOUT US</p>
        <h1 className="mt-3 font-heading text-4xl font-bold">{settings.aboutTitle}</h1>
        <div className="mt-10 space-y-5 text-lg leading-relaxed text-charcoal/80">
          {paragraphs.length > 0 ? paragraphs.map((p, i) => <p key={i}>{p}</p>) : <p className="italic text-charcoal/60">Our story is being written. Please check back soon.</p>}
        </div>
      </div>
    </main>
  );
}
