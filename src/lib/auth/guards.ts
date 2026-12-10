import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/session";
import { can, type Permission } from "@/lib/auth/permissions";

export type CurrentAdmin = NonNullable<Awaited<ReturnType<typeof getCurrentAdmin>>>;

// Every protected page and action calls one of these. The layout check alone is not enough.
export async function requireAdmin(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  if (admin.mustChangePassword) redirect("/admin/change-password");
  return admin;
}

export async function requirePermission(permission: Permission): Promise<CurrentAdmin> {
  const admin = await requireAdmin();
  if (!can(admin.role, permission)) redirect("/admin?denied=1");
  return admin;
}
