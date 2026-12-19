import Link from "next/link";
import SiteNavigation from "@/components/SiteNavigation";
import { getActiveBanners } from "@/lib/queries/home";
import { getSiteSettings } from "@/lib/queries/content";

export default async function SiteHeader() {
  const [banners, settings] = await Promise.all([getActiveBanners(), getSiteSettings()]);
  const whatsapp = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent("Hello Griha Pravesh, I am interested in your tiles, granite and surfaces collection. Please share more information.")}`;

  return (
    <>
      {banners.length > 0 && (
        <div className="bg-gold text-charcoal">
          {banners.map((banner) => (
            <div key={String(banner._id)} className="flex flex-wrap items-center justify-center gap-3 px-4 py-2 text-center text-xs font-semibold sm:text-sm">
              <span>{banner.message}</span>
              {banner.linkUrl && banner.linkLabel && (
                <Link href={banner.linkUrl} className="underline underline-offset-4">{banner.linkLabel}</Link>
              )}
            </div>
          ))}
        </div>
      )}
      <header className="site-header sticky top-0 z-50 bg-charcoal text-ivory">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
          <Link href="/" className="site-brand shrink-0" aria-label="Griha Pravesh home">
            <span className="font-heading text-lg font-bold tracking-[0.12em] sm:text-xl">GRIHA PRAVESH</span>
            <span className="mt-1 block text-[9px] font-semibold tracking-[0.25em] text-gold sm:text-[10px]">TILES • GRANITE • SURFACES</span>
          </Link>
          <SiteNavigation whatsapp={whatsapp} />
        </div>
      </header>
    </>
  );
}
