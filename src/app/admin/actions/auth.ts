"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { logActivity } from "@/lib/audit";
import { getClientIp } from "@/lib/request";
import { checkRateLimit, clearFailures, recordFailure } from "@/lib/auth/rate-limit";
import { hashPassword, MIN_PASSWORD_LENGTH, verifyPassword } from "@/lib/auth/password";
import { createSession, destroyCurrentSession, getCurrentAdmin, revokeAllSessions } from "@/lib/auth/session";
import { AdminUser } from "@/models/AdminUser";

export type FormState = { error?: string; success?: string } | undefined;

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
});

export async function loginAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) {
    return { error: "Enter a valid email and password." };
  }

  const ip = await getClientIp();
  const key = `${ip}|${parsed.data.email}`;
  const limit = checkRateLimit(key);
  if (!limit.allowed) {
    return { error: `Too many failed attempts. Try again in about ${limit.retryAfterMinutes} minutes.` };
  }

  await connectToDatabase();
  const admin = await AdminUser.findOne({ email: parsed.data.email }).select("+passwordHash");
  const passwordOk = admin ? await verifyPassword(parsed.data.password, admin.passwordHash) : false;

  if (!admin || !admin.isActive || !passwordOk) {
    recordFailure(key);
    await logActivity({ adminEmail: parsed.data.email, action: "login_failed", details: `IP ${ip}` });
    return { error: "Incorrect email or password." };
  }

  clearFailures(key);
  await AdminUser.updateOne({ _id: admin._id }, { lastLoginAt: new Date() });

  const userAgent = (await headers()).get("user-agent") ?? "";
  await createSession(String(admin._id), userAgent);
  await logActivity({ adminId: String(admin._id), adminEmail: admin.email, action: "login", details: `IP ${ip}` });

  redirect(admin.role === "store_manager" ? (admin.mustChangePassword ? "/store/change-password" : "/store") : admin.mustChangePassword ? "/admin/change-password" : "/admin");
}

export async function logoutAction(): Promise<void> {
  const admin = await getCurrentAdmin();
  await destroyCurrentSession();
  if (admin) {
    await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "logout" });
  }
  redirect("/admin/login");
}

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password").max(200),
    newPassword: z.string().min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters`).max(200),
    confirmPassword: z.string().max(200),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "The new passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "Choose a password different from the current one",
    path: ["newPassword"],
  });

export async function changePasswordAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const current = await getCurrentAdmin();
  if (!current) redirect("/admin/login");

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the password fields." };
  }

  await connectToDatabase();
  const admin = await AdminUser.findById(current.id).select("+passwordHash");
  if (!admin || !(await verifyPassword(parsed.data.currentPassword, admin.passwordHash))) {
    return { error: "Your current password is incorrect." };
  }

  admin.passwordHash = await hashPassword(parsed.data.newPassword);
  admin.mustChangePassword = false;
  await admin.save();

  // Sign out every other device, then issue a fresh session for this one.
  await revokeAllSessions(current.id);
  await createSession(current.id, (await headers()).get("user-agent") ?? "");
  await logActivity({ adminId: current.id, adminEmail: current.email, action: "password_changed" });

  redirect(current.role === "store_manager" ? "/store" : "/admin");
}
