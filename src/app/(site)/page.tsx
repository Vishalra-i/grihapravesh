import Link from "next/link";
import EnquiryForm from "@/components/EnquiryForm";
import { getSiteSettings } from "@/lib/queries/content";
import { getPublicCategories, getActiveOutlets } from "@/lib/queries/catalogue";
import { getHomeCollections, getGalleryItems } from "@/lib/queries/home";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, categories, collections, gallery, outlets] = await Promise.all([
    getSiteSettings(),
    getPublicCategories(),
    getHomeCollections(),
    getGalleryItems(undefined, 6),
    getActiveOutlets(),
  ]);

  return (
    <main>
      {/* Hero */}
      <section
        className="relative flex min-h-[78vh] items-end overflow-hidden bg-gradient-to-br from-[#30343b] via-charcoal to-[#15171b] px-6 pb-20 pt-28 text-ivory md:px-14"
        style={settings.heroImageUrl ? { backgroundImage: `linear-gradient(180deg, rgba(30,33,38,.3), rgba(30,33,38,.9)), url(${settings.heroImageUrl})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
      >
        <div className="mx-auto w-full max-w-6xl">
          <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">SURFACES. ELEVATED.</p>
          <h1 className="mt-4 max-w-3xl font-heading text-5xl font-bold leading-tight md:text-7xl">{settings.heroHeading}</h1>
          <p className="mt-6 max-w-xl text-lg text-ivory/80">{settings.heroDescription}</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/products" className="bg-gold px-6 py-3 font-semibold text-charcoal transition hover:bg-[#dfc18c]">Explore Collections</Link>
            <Link href="/outlets" className="border border-ivory/50 px-6 py-3 font-semibold hover:border-gold hover:text-gold">Find a Store</Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="px-6 py-20 md:px-14">
          <div className="mx-auto max-w-6xl">
            <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">OUR RANGE</p>
            <h2 className="mt-3 font-heading text-3xl font-bold md:text-4xl">Surfaces for every room.</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((c) => (
                <Link key={c.slug} href={`/products?category=${c.slug}`} className="group border border-charcoal/10 bg-white p-6 hover:border-gold">
                  <h3 className="font-heading text-lg font-bold group-hover:text-gold">{c.name}</h3>
                  {c.description && <p className="mt-2 text-sm text-charcoal/65">{c.description}</p>}
                  <p className="mt-4 text-sm font-semibold underline">Explore</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured collections */}
      {collections.length > 0 && (
        <section className="bg-charcoal px-6 py-20 text-ivory md:px-14">
          <div className="mx-auto max-w-6xl">
            <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">COLLECTIONS</p>
            <h2 className="mt-3 font-heading text-3xl font-bold md:text-4xl">Curated looks, editorially selected.</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {collections.map((c) => (
                <Link key={String(c._id)} href={c.linkUrl || "/collections"} className="group relative flex aspect-[4/3] items-end overflow-hidden bg-[#2a2d33] p-6">
                  {c.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.imageUrl} alt={`${c.name} tile and surface collection`} className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-500 group-hover:scale-105 group-hover:opacity-90" loading="lazy" />
                  )}
                  <div className="relative">
                    <h3 className="font-heading text-xl font-bold">{c.name}</h3>
                    {c.description && <p className="mt-1 text-sm text-ivory/75">{c.description}</p>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Griha Pravesh */}
      <section className="px-6 py-20 md:px-14">
        <div className="mx-auto max-w-6xl">
          <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">WHY GRIHA PRAVESH</p>
          <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {settings.whyItems.filter((item) => item.title).map((item) => (
              <div key={item.title} className="border-t-2 border-gold pt-6">
                <h3 className="font-heading text-lg font-bold">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/70">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Inspiration teaser */}
      {gallery.length > 0 && (
        <section className="bg-white px-6 py-20 md:px-14">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">INSPIRATION</p>
                <h2 className="mt-3 font-heading text-3xl font-bold md:text-4xl">Spaces, considered.</h2>
              </div>
              <Link href="/inspiration" className="text-sm font-semibold underline">View all photographs</Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
              {gallery.map((item) => (
                <figure key={String(item._id)} className="relative aspect-[4/3] overflow-hidden bg-charcoal/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" loading="lazy" />
                  <figcaption className="absolute bottom-2 left-2 bg-charcoal/70 px-2 py-1 text-xs text-ivory">{item.title}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Outlets */}
      <section className="px-6 py-20 md:px-14">
        <div className="mx-auto max-w-6xl">
          <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">OUR OUTLETS</p>
          <h2 className="mt-3 font-heading text-3xl font-bold md:text-4xl">Find Griha Pravesh Near You.</h2>
          <div className="mt-8 flex flex-wrap gap-3">
            {outlets.map((o) => (
              <span key={String(o._id)} className="border border-charcoal/20 bg-white px-4 py-2 text-sm">{o.name}, {o.state}</span>
            ))}
          </div>
          <Link href="/outlets" className="mt-8 inline-block text-sm font-semibold underline">Outlet details and directions</Link>
        </div>
      </section>

      {/* Franchise banner */}
      <section className="bg-charcoal px-6 py-20 text-ivory md:px-14">
        <div className="mx-auto max-w-6xl">
          <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">FRANCHISE</p>
          <h2 className="mt-3 font-heading text-3xl font-bold md:text-4xl">Own Your Griha Pravesh.</h2>
          <p className="mt-4 max-w-2xl text-ivory/80">{settings.franchiseIntro}</p>
          <p className="mt-2 text-sm text-gold">Franchise opportunities launching soon.</p>
          <Link href="/franchise" className="mt-8 inline-block bg-gold px-6 py-3 font-semibold text-charcoal hover:bg-gold/90">Join the Franchise Waiting List</Link>
        </div>
      </section>

      {/* Enquiry */}
      <section id="enquiry" className="mx-auto max-w-3xl px-6 py-20 md:px-0">
        <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">ENQUIRY</p>
        <h2 className="mt-3 font-heading text-3xl font-bold">Let&apos;s Find the Perfect Surface for Your Space.</h2>
        <div className="mt-8">
          <EnquiryForm />
        </div>
      </section>
    </main>
  );
}
