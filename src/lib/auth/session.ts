import { randomBytes, createHash } from "crypto";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/mongodb";
import { AdminSession } from "@/models/AdminSession";
import { AdminUser } from "@/models/AdminUser";
import type { Role } from "@/lib/auth/permissions";

export const SESSION_COOKIE = "gp_admin_session";
const SESSION_DAYS = 7;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Call only from Server Actions or Route Handlers, where cookies can be set.
export async function createSession(adminId: string, userAgent: string): Promise<void> {
  await connectToDatabase();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await AdminSession.create({ tokenHash: hashToken(token), admin: adminId, expiresAt, userAgent: userAgent.slice(0, 200) });

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getCurrentAdmin() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  await connectToDatabase();

  const session = await AdminSession.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } }).lean();
  if (!session) return null;

  const admin = await AdminUser.findById(session.admin).lean();
  if (!admin || !admin.isActive) return null;

  return {
    id: String(admin._id),
    email: admin.email,
    name: admin.name,
    role: admin.role as Role,
    outletId: admin.outlet ? String(admin.outlet) : null,
    mustChangePassword: admin.mustChangePassword,
  };
}

// Call only from Server Actions or Route Handlers.
export async function destroyCurrentSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await connectToDatabase();
    await AdminSession.deleteOne({ tokenHash: hashToken(token) });
  }
  store.delete({ name: SESSION_COOKIE, path: "/admin" });
  store.delete({ name: SESSION_COOKIE, path: "/" });
}

// Used after password changes, role changes or deactivation.
export async function revokeAllSessions(adminId: string): Promise<void> {
  await connectToDatabase();
  await AdminSession.deleteMany({ admin: adminId });
}
