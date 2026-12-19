import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/session";
import { logoutAction } from "@/app/admin/actions/auth";
export const dynamic = "force-dynamic";
export default async function StorePanelLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentAdmin();
  if (!user) redirect("/store/login");
  if (user.role !== "store_manager" || !user.outletId) redirect("/admin");
  return <div className="min-h-screen bg-ivory md:flex"><aside className="flex w-full flex-col bg-charcoal text-ivory md:min-h-screen md:w-64"><div className="border-b border-white/10 p-6"><p className="font-heading text-sm font-bold tracking-widest">GRIHA PRAVESH</p><p className="mt-1 text-xs text-gold">Store desk</p></div><nav className="flex-1 space-y-1 p-4">{[["/store","Dashboard"],["/store/stock","Stock"],["/store/sales","Sales & invoices"],["/store/purchases","Purchases"],["/store/change-password","Change password"]].map(([href,label])=><Link key={href} href={href} className="block px-3 py-2 text-sm text-ivory/80 hover:bg-white/5 hover:text-gold">{label}</Link>)}</nav><div className="border-t border-white/10 p-4 text-sm"><p className="font-semibold">{user.name}</p><form action={logoutAction} className="mt-3"><button className="text-xs font-semibold text-gold">Sign out</button></form></div></aside><main className="min-w-0 flex-1 p-5 md:p-10">{children}</main></div>;
}
