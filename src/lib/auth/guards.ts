import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/session";
import { can, type Permission } from "@/lib/auth/permissions";
import { connectToDatabase } from "@/lib/mongodb";
import { Outlet } from "@/models/Outlet";

export type CurrentAdmin = NonNullable<Awaited<ReturnType<typeof getCurrentAdmin>>>;

// Every protected page and action calls one of these. The layout check alone is not enough.
export async function requireAdmin(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  if (admin.role === "store_manager") redirect("/store");
  if (admin.mustChangePassword) redirect("/admin/change-password");
  return admin;
}

export async function requirePermission(permission: Permission): Promise<CurrentAdmin> {
  const admin = await requireAdmin();
  if (!can(admin.role, permission)) redirect("/admin?denied=1");
  return admin;
}

export async function requireStoreManager(): Promise<CurrentAdmin & { outletId: string }> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/store/login");
  if (admin.role !== "store_manager" || !admin.outletId) redirect("/admin");
  if (admin.mustChangePassword) redirect("/store/change-password");
  await connectToDatabase();
  if (!(await Outlet.exists({ _id: admin.outletId, isActive: true }))) redirect("/store/login");
  return admin as CurrentAdmin & { outletId: string };
}
