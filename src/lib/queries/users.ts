import { connectToDatabase } from "@/lib/mongodb";
import { AdminUser } from "@/models/AdminUser";

// Names offered in the "Assigned to" dropdown.
export async function getActiveAdminNames(): Promise<string[]> {
  await connectToDatabase();
  const admins = await AdminUser.find({ isActive: true }).select("name").sort({ name: 1 }).lean();
  return admins.map((admin) => admin.name);
}
