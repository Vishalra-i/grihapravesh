import { connectToDatabase } from "@/lib/mongodb";
import { AdminActivityLog } from "@/models/AdminActivityLog";

type LogInput = {
  adminId?: string | null;
  adminEmail: string;
  action: string;
  target?: string;
  details?: string;
};

// Logging must never break the action that triggered it.
export async function logActivity(input: LogInput): Promise<void> {
  try {
    await connectToDatabase();
    await AdminActivityLog.create({
      adminId: input.adminId ?? null,
      adminEmail: input.adminEmail,
      action: input.action,
      target: input.target ?? "",
      details: input.details ?? "",
    });
  } catch (error) {
    console.error("[audit] failed to write activity log", error);
  }
}
