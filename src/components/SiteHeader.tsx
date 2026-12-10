import Link from "next/link";
import { getActiveBanners } from "@/lib/queries/home";
import { getSiteSettings } from "@/lib/queries/content";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/collections", label: "Collections" },
  { href: "/inspiration", label: "Inspiration" },
  { href: "/outlets", label: "Our Outlets" },
  { href: "/franchise", label: "Franchise" },
  { href: "/about", label: "About Us" },
];

export default async function SiteHeader() {
  const [banners, settings] = await Promise.all([getActiveBanners(), getSiteSettings()]);
  const whatsapp = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent("Hello Griha Pravesh, I am interested in your tiles, granite and surfaces collection. Please share more information.")}`;

  return (
    <>
      {banners.length > 0 && (
        <div className="bg-gold text-charcoal">
          {banners.map((banner) => (
            <div key={String(banner._id)} className="flex flex-wrap items-center justify-center gap-3 px-4 py-2 text-sm font-semibold">
              <span>{banner.message}</span>
              {banner.linkUrl && banner.linkLabel && (
                <Link href={banner.linkUrl} className="underline">{banner.linkLabel}</Link>
              )}
            </div>
          ))}
        </div>
      )}
      <header className="sticky top-0 z-50 bg-charcoal text-ivory">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4 md:px-14">
          <Link href="/" className="font-heading text-lg font-bold tracking-[0.12em]">
            GRIHA PRAVESH
            <span className="block text-[10px] font-semibold tracking-[0.3em] text-gold">TILES • GRANITE • SURFACES</span>
          </Link>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Main">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-gold">{link.label}</Link>
            ))}
          </nav>
          <a href={whatsapp} className="bg-gold px-4 py-2 text-sm font-semibold text-charcoal hover:bg-gold/90">WhatsApp Enquiry</a>
        </div>
      </header>
    </>
  );
}
