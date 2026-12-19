import Link from "next/link";
import { getSiteSettings } from "@/lib/queries/content";
import { getPublicCategories } from "@/lib/queries/catalogue";

export default async function SiteFooter() {
  const [settings, categories] = await Promise.all([getSiteSettings(), getPublicCategories()]);

  return (
    <footer className="bg-[#15171b] px-6 py-14 text-sm text-ivory/70 md:px-14">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-4">
        <div>
          <p className="font-heading font-bold tracking-[0.12em] text-ivory">GRIHA PRAVESH</p>
          <p className="mt-2 font-heading text-gold">Surfaces. Elevated.</p>
          {settings.footerText && <p className="mt-4">{settings.footerText}</p>}
        </div>
        <div>
          <p className="font-heading font-semibold uppercase tracking-wider text-ivory">Products</p>
          <ul className="mt-4 space-y-2">
            {categories.map((c) => (
              <li key={c.slug}><Link href={`/products?category=${c.slug}`} className="hover:text-gold">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-heading font-semibold uppercase tracking-wider text-ivory">Company</p>
          <ul className="mt-4 space-y-2">
            <li><Link href="/outlets" className="hover:text-gold">Our Outlets</Link></li>
            <li><Link href="/franchise" className="hover:text-gold">Franchise</Link></li>
            <li><Link href="/about" className="hover:text-gold">About Us</Link></li>\n            <li><a href="https://admin.grihapravesh.site" className="hover:text-gold">Store Login ↗</a></li>
            <li><Link href="/#enquiry" className="hover:text-gold">Contact</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-heading font-semibold uppercase tracking-wider text-ivory">Contact</p>
          <ul className="mt-4 space-y-2">
            <li><a href={`mailto:${settings.contactEmail}`} className="hover:text-gold">{settings.contactEmail}</a></li>
            <li><a href={`tel:${settings.contactPhone.replace(/\s/g, "")}`} className="hover:text-gold">{settings.contactPhone}</a></li>
            <li>{settings.website}</li>
          </ul>
          <div className="mt-4 flex gap-4">
            {settings.instagramUrl && <a href={settings.instagramUrl} className="hover:text-gold" target="_blank" rel="noopener noreferrer">Instagram</a>}
            {settings.facebookUrl && <a href={settings.facebookUrl} className="hover:text-gold" target="_blank" rel="noopener noreferrer">Facebook</a>}
          </div>
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-6xl border-t border-white/10 pt-6 text-xs">© {new Date().getFullYear()} Griha Pravesh. All rights reserved.</p>
    </footer>
  );
}
