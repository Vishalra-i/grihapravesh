import Link from "next/link";
import EnquiryForm from "@/components/EnquiryForm";
import { getSiteSettings } from "@/lib/queries/content";
import { getPublicCategories, getActiveOutlets } from "@/lib/queries/catalogue";
import { getHomeCollections, getGalleryItems } from "@/lib/queries/home";

export const dynamic = "force-dynamic";

const surfaceInspiration = [
  {
    name: "Calacatta-inspired marble",
    type: "MARBLE LOOK",
    description: "Bright white tones with expressive, soft veining.",
    visual: "bg-[linear-gradient(135deg,#f7f4ed_0%,#e7e1d5_48%,#faf8f3_100%)]",
    pattern: "bg-[linear-gradient(118deg,transparent_0%,transparent_38%,rgba(133,119,101,.24)_39%,transparent_41%,transparent_62%,rgba(133,119,101,.18)_63%,transparent_65%)]",
  },
  {
    name: "Warm travertine",
    type: "STONE LOOK",
    description: "Quiet beige layers for calm, timeless spaces.",
    visual: "bg-[linear-gradient(135deg,#d7c4a5_0%,#eee3d0_48%,#c7b18f_100%)]",
    pattern: "bg-[repeating-linear-gradient(7deg,transparent_0px,transparent_17px,rgba(105,81,53,.13)_18px,transparent_21px)]",
  },
  {
    name: "Urban concrete",
    type: "CONCRETE LOOK",
    description: "Understated grey character with a modern edge.",
    visual: "bg-[linear-gradient(135deg,#c9c9c5_0%,#e5e3de_50%,#aaa9a3_100%)]",
    pattern: "bg-[radial-gradient(ellipse_at_20%_30%,rgba(70,70,65,.12),transparent_35%),radial-gradient(ellipse_at_75%_70%,rgba(70,70,65,.1),transparent_32%)]",
  },
  {
    name: "Deep graphite",
    type: "DARK STONE LOOK",
    description: "Rich charcoal tones for bold architectural details.",
    visual: "bg-[linear-gradient(135deg,#25272a_0%,#55534e_52%,#191b1e_100%)]",
    pattern: "bg-[linear-gradient(32deg,transparent_0%,transparent_45%,rgba(235,226,208,.13)_46%,transparent_47%,transparent_70%,rgba(235,226,208,.1)_71%,transparent_72%)]",
  },
];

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

      {/* Surface inspiration — visual concepts, not live inventory */}
      <section className="bg-[#f4f1eb] px-6 py-20 md:px-14">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">THE MATERIAL EDIT</p>
              <h2 className="mt-3 max-w-2xl font-heading text-3xl font-bold md:text-4xl">Find the surface that sets the mood.</h2>
              <p className="mt-4 max-w-xl text-sm leading-6 text-charcoal/65">A few visual directions to help you imagine your space. These are illustrative finishes, not confirmed product listings or stock.</p>
            </div>
            <Link href="/products" className="text-sm font-semibold underline underline-offset-4">Browse actual catalogue</Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {surfaceInspiration.map((item) => (
              <article key={item.name} className="group overflow-hidden border border-charcoal/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <div className={`relative aspect-[4/5] overflow-hidden ${item.visual}`}>
                  <div className={`absolute -inset-8 rotate-[-12deg] scale-110 opacity-90 transition duration-700 group-hover:scale-125 ${item.pattern}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-white/10" />
                  <span className="absolute left-4 top-4 border border-white/60 bg-white/75 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-charcoal backdrop-blur">{item.type}</span>
                  <span className="absolute bottom-4 right-4 h-10 w-10 border border-white/60 bg-white/20 backdrop-blur" />
                </div>
                <div className="p-5">
                  <h3 className="font-heading text-lg font-bold text-charcoal">{item.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-charcoal/65">{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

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
