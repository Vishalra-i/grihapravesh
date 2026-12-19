import Link from "next/link";
import { logoutAction } from "@/app/admin/actions/auth";
import { ROLE_LABELS, can, type Role, type Permission } from "@/lib/auth/permissions";

type Props = {
  name: string;
  role: Role;
};

const LINKS: { href: string; label: string; permission?: Permission }[] = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/franchise-applications", label: "Franchise applications", permission: "leads:view" },
  { href: "/admin/enquiries", label: "Customer enquiries", permission: "leads:view" },
  { href: "/admin/products", label: "Products", permission: "content:manage" },
  { href: "/admin/categories", label: "Categories", permission: "content:manage" },
  { href: "/admin/outlets", label: "Outlets", permission: "outlets:manage" },
  { href: "/admin/stores", label: "All stores", permission: "users:manage" },
  { href: "/admin/banners", label: "Promotional banners", permission: "content:manage" },
  { href: "/admin/collections", label: "Featured collections", permission: "content:manage" },
  { href: "/admin/gallery", label: "Inspiration gallery", permission: "content:manage" },
  { href: "/admin/content", label: "Website content", permission: "content:manage" },
  { href: "/admin/users", label: "Users", permission: "users:manage" },
  { href: "/admin/activity-logs", label: "Activity log", permission: "logs:view" },
  { href: "/admin/change-password", label: "Change password" },
];

export default function AdminSidebar({ name, role }: Props) {
  const links = LINKS.filter((link) => !link.permission || can(role, link.permission));

  return (
    <aside className="flex w-full flex-col bg-charcoal text-ivory md:min-h-screen md:w-64">
      <div className="border-b border-white/10 p-6">
        <p className="font-heading text-sm font-bold tracking-[0.15em]">GRIHA PRAVESH</p>
        <p className="mt-1 text-xs text-gold">Admin</p>
      </div>

      <nav className="flex-1 space-y-1 p-4" aria-label="Admin">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="block px-3 py-2 text-sm text-ivory/80 hover:bg-white/5 hover:text-gold">
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4 text-sm">
        <p className="font-semibold">{name}</p>
        <p className="text-xs text-ivory/60">{ROLE_LABELS[role]}</p>
        <form action={logoutAction} className="mt-3">
          <button type="submit" className="text-xs font-semibold text-gold hover:underline">
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
