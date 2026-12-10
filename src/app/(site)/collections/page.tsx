import type { Metadata } from "next";
import Link from "next/link";
import { getAllCollections } from "@/lib/queries/home";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Collections", description: "Curated tile and surface collections from Griha Pravesh." };

export default async function CollectionsPage() {
  const collections = await getAllCollections();

  return (
    <main className="px-6 py-16 md:px-14">
      <div className="mx-auto max-w-6xl">
        <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">COLLECTIONS</p>
        <h1 className="mt-3 font-heading text-4xl font-bold">Curated looks.</h1>
        {collections.length === 0 ? (
          <p className="mt-10 text-charcoal/60">Collections are being prepared. Browse all products in the meantime.</p>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((c) => (
              <Link key={String(c._id)} href={c.linkUrl || "/products"} className="group bg-white">
                <div className="aspect-[4/3] bg-charcoal/5">
                  {c.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.imageUrl} alt={c.name} className="h-full w-full object-cover" loading="lazy" />
                  )}
                </div>
                <div className="p-5">
                  <h2 className="font-heading text-lg font-bold group-hover:text-gold">{c.name}</h2>
                  {c.description && <p className="mt-1 text-sm text-charcoal/65">{c.description}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
