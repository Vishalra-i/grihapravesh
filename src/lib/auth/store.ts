import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/session";
export async function requireSuperAdmin() {
  const user = await getCurrentAdmin();
  if (!user) redirect("/admin/login");
  if (user.role !== "super_admin") redirect("/admin?denied=1");
  if (user.mustChangePassword) redirect("/admin/change-password");
  return user;
}
