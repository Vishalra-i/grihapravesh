"use client";

import { useState } from "react";
import Link from "next/link";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/collections", label: "Collections" },
  { href: "/inspiration", label: "Inspiration" },
  { href: "/outlets", label: "Our Outlets" },
  { href: "/franchise", label: "Franchise" },
  { href: "/about", label: "About Us" },
];

export default function SiteNavigation({ whatsapp }: { whatsapp: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="site-navigation">
      <nav className="hidden items-center gap-5 lg:flex" aria-label="Main navigation">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="site-nav-link">{link.label}</Link>
        ))}
      </nav>

      <div className="hidden items-center gap-3 lg:flex">
        <a href="https://admin.grihapravesh.site" className="site-login-link">Store Login <span aria-hidden="true">↗</span></a>
        <a href={whatsapp} className="site-whatsapp-link">WhatsApp Enquiry</a>
      </div>

      <button
        type="button"
        className="site-menu-button lg:hidden"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls="mobile-site-menu"
        onClick={() => setOpen((value) => !value)}
      >
        <span className={open ? "site-menu-line is-open" : "site-menu-line"} />
        <span className={open ? "site-menu-line is-open" : "site-menu-line"} />
        <span className={open ? "site-menu-line is-open" : "site-menu-line"} />
      </button>

      {open && (
        <div id="mobile-site-menu" className="site-mobile-menu lg:hidden">
          <nav aria-label="Mobile navigation" className="grid">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="site-mobile-link" onClick={() => setOpen(false)}>
                {link.label}<span aria-hidden="true">↗</span>
              </Link>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
            <a href="https://admin.grihapravesh.site" className="site-login-link justify-center">Store Login ↗</a>
            <a href={whatsapp} className="site-whatsapp-link justify-center">WhatsApp</a>
          </div>
        </div>
      )}
    </div>
  );
}
