import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { hashPassword, MIN_PASSWORD_LENGTH } from "@/lib/auth/password";
import { AdminUser } from "@/models/AdminUser";
import { Outlet } from "@/models/Outlet";
import { slugify } from "@/lib/slug";

// The four existing outlets. Addresses and phone numbers are added later from the admin panel.
const OUTLETS = ["Jashpur", "Kunkuri", "Bagicha", "Kusmi"];

// Passwords from the original brief and other common choices are refused.
const BLOCKED_PASSWORDS = new Set(["12345678", "123456789012", "password", "griha123"]);

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const name = process.env.ADMIN_NAME?.trim() || "Super Admin";
  const password = process.env.ADMIN_INITIAL_PASSWORD ?? "";

  if (!email) throw new Error("Set ADMIN_EMAIL in .env.local");
  if (password.length < MIN_PASSWORD_LENGTH) throw new Error(`ADMIN_INITIAL_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters`);
  if (BLOCKED_PASSWORDS.has(password)) throw new Error("ADMIN_INITIAL_PASSWORD is too common. Choose a stronger one.");

  await connectToDatabase();

  if (await AdminUser.exists({ email })) {
    console.log(`Admin ${email} already exists. Nothing changed.`);
  } else {
    await AdminUser.create({
      email,
      name,
      role: "super_admin",
      passwordHash: await hashPassword(password),
      isActive: true,
      mustChangePassword: true,
    });
    console.log(`Created super admin ${email}. Log in and change the password when prompted.`);
  }

  for (const town of OUTLETS) {
    const slug = slugify(town);
    await Outlet.updateOne(
      { slug },
      { $setOnInsert: { name: town, slug, city: town, state: "Chhattisgarh", isActive: true, phones: [] } },
      { upsert: true },
    );
  }
  console.log(`Outlets ready: ${OUTLETS.join(", ")}.`);

  await mongoose.disconnect();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
