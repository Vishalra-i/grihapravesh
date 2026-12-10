import type { Metadata } from "next";
import Link from "next/link";
import { getGalleryItems } from "@/lib/queries/home";
import { GALLERY_ROOMS } from "@/models/GalleryItem";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Inspiration", description: "Interiors styled with Griha Pravesh surfaces." };

export default async function InspirationPage({ searchParams }: { searchParams: Promise<{ room?: string }> }) {
  const { room } = await searchParams;
  const items = await getGalleryItems(room && (GALLERY_ROOMS as readonly string[]).includes(room) ? room : undefined);

  return (
    <main className="px-6 py-16 md:px-14">
      <div className="mx-auto max-w-6xl">
        <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">INSPIRATION</p>
        <h1 className="mt-3 font-heading text-4xl font-bold">Spaces, considered.</h1>
        <nav className="mt-8 flex flex-wrap gap-3 text-sm" aria-label="Room types">
          <Link href="/inspiration" className={`border px-4 py-2 ${!room ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/30"}`}>All</Link>
          {GALLERY_ROOMS.map((r) => (
            <Link key={r} href={`/inspiration?room=${encodeURIComponent(r)}`} className={`border px-4 py-2 ${room === r ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/30"}`}>{r}</Link>
          ))}
        </nav>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <figure key={String(item._id)} className="relative aspect-[4/3] overflow-hidden bg-charcoal/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" loading="lazy" />
              <figcaption className="absolute bottom-3 left-3 bg-charcoal/75 px-3 py-1 text-xs text-ivory">
                {item.title}
                {item.linkUrl && <Link href={item.linkUrl} className="ml-2 underline">Explore similar tiles</Link>}
              </figcaption>
            </figure>
          ))}
        </div>
        {items.length === 0 && <p className="mt-10 text-charcoal/60">Photographs for this room type are coming soon.</p>}
      </div>
    </main>
  );
}
