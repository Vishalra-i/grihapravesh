"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import mongoose from "mongoose";
import { requirePermission } from "@/lib/auth/guards";
import { hashPassword, MIN_PASSWORD_LENGTH } from "@/lib/auth/password";
import { ROLES, ROLE_LABELS, type Role } from "@/lib/auth/permissions";
import { revokeAllSessions } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/mongodb";
import { logActivity } from "@/lib/audit";
import { AdminUser } from "@/models/AdminUser";
import { Outlet } from "@/models/Outlet";
import type { FormState } from "@/app/admin/actions/auth";

const passwordField = z.string().min(MIN_PASSWORD_LENGTH, `Temporary password must be at least ${MIN_PASSWORD_LENGTH} characters`).max(200);

const createUserSchema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(120),
  role: z.enum(ROLES),
  temporaryPassword: passwordField,
  outletId: z.string().refine((value) => value === "" || /^[a-f\d]{24}$/i.test(value), "Choose a valid store").optional(),
});

export async function createUserAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const admin = await requirePermission("users:manage");

  const parsed = createUserSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    role: formData.get("role"),
    temporaryPassword: formData.get("temporaryPassword"),
    outletId: String(formData.get("outletId") ?? ""),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the fields." };

  await connectToDatabase();
  if (parsed.data.role === "store_manager" && (!parsed.data.outletId || !(await Outlet.exists({ _id: parsed.data.outletId, isActive: true })))) {
    return { error: "Select a valid store for this manager." };
  }
  if (await AdminUser.exists({ email: parsed.data.email })) {
    return { error: "A user with this email already exists." };
  }

  await AdminUser.create({
    name: parsed.data.name,
    email: parsed.data.email,
    role: parsed.data.role,
    outlet: parsed.data.role === "store_manager" && parsed.data.outletId ? new mongoose.Types.ObjectId(parsed.data.outletId) : null,
    passwordHash: await hashPassword(parsed.data.temporaryPassword),
    isActive: true,
    mustChangePassword: true,
  });

  await logActivity({
    adminId: admin.id,
    adminEmail: admin.email,
    action: "user_created",
    target: parsed.data.email,
    details: `role ${ROLE_LABELS[parsed.data.role]}`,
  });

  revalidatePath("/admin/users");
  return { success: `Created ${parsed.data.email}. They must change the password at first login.` };
}

const updateUserSchema = z.object({
  role: z.enum(ROLES),
  isActive: z.boolean(),
  newPassword: z.string().max(200),
  outletId: z.string().refine((value) => value === "" || /^[a-f\d]{24}$/i.test(value), "Choose a valid store").optional(),
});

// One form per user row: role, active status, and an optional password reset.
export async function updateUserAction(userId: string, _previous: FormState, formData: FormData): Promise<FormState> {
  const admin = await requirePermission("users:manage");

  const parsed = updateUserSchema.safeParse({
    role: formData.get("role"),
    isActive: formData.get("isActive") === "on",
    newPassword: String(formData.get("newPassword") ?? ""),
    outletId: String(formData.get("outletId") ?? ""),
  });
  if (!parsed.success) return { error: "Check the values and try again." };

  const isSelf = userId === admin.id;
  if (isSelf && (!parsed.data.isActive || parsed.data.role !== admin.role)) {
    return { error: "You cannot change your own role or deactivate your own account." };
  }

  if (parsed.data.newPassword) {
    const passwordCheck = passwordField.safeParse(parsed.data.newPassword);
    if (!passwordCheck.success) return { error: passwordCheck.error.issues[0]?.message ?? "Invalid password." };
  }

  await connectToDatabase();
  const target = await AdminUser.findById(userId);
  if (!target) return { error: "User not found." };
  // Choosing a store explicitly assigns this account to the store manager role.
  const role: Role = parsed.data.outletId ? "store_manager" : parsed.data.role;
  const outletValid = parsed.data.outletId && (await Outlet.exists({ _id: parsed.data.outletId, isActive: true }) || String(target.outlet ?? "") === parsed.data.outletId);
  if (role === "store_manager" && !outletValid) return { error: "Select an active store for this manager." };

  const changes: string[] = [];
  if (target.role !== role) {
    changes.push(`role ${ROLE_LABELS[target.role as Role]} → ${ROLE_LABELS[role]}`);
    target.role = role;
  }
  const newOutlet = role === "store_manager" ? parsed.data.outletId : null;
  if (String(target.outlet ?? "") !== String(newOutlet ?? "")) {
    changes.push("store assignment updated");
    target.outlet = newOutlet ? new mongoose.Types.ObjectId(newOutlet) : null;
  }
  if (target.isActive !== parsed.data.isActive) {
    changes.push(parsed.data.isActive ? "activated" : "deactivated");
    target.isActive = parsed.data.isActive;
  }
  if (parsed.data.newPassword) {
    target.passwordHash = await hashPassword(parsed.data.newPassword);
    target.mustChangePassword = true;
    changes.push("password reset");
  }

  await target.save();

  // Deactivated users, reset passwords and role changes all end existing sessions.
  if (changes.length > 0) {
    await revokeAllSessions(userId);
    await logActivity({
      adminId: admin.id,
      adminEmail: admin.email,
      action: "user_updated",
      target: target.email,
      details: changes.join(", "),
    });
  }

  revalidatePath("/admin/users");
  return { success: changes.length > 0 ? "Saved." : "No changes." };
}
