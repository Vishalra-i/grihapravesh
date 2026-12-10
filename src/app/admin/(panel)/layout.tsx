import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/guards";
import AdminSidebar from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Griha Pravesh Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Redirects to login or password change when the session is missing or invalid.
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen bg-ivory md:flex">
      <AdminSidebar name={admin.name} role={admin.role} />
      <div className="flex-1 p-6 md:p-10">{children}</div>
    </div>
  );
}
