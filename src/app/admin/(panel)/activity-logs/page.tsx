import { requirePermission } from "@/lib/auth/guards";
import { connectToDatabase } from "@/lib/mongodb";
import { formatDateTime } from "@/lib/utils";
import { AdminActivityLog } from "@/models/AdminActivityLog";

export const metadata = { title: "Activity log" };

export default async function ActivityLogsPage() {
  await requirePermission("logs:view");

  await connectToDatabase();
  const logs = await AdminActivityLog.find().sort({ createdAt: -1 }).limit(200).lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold">Activity log</h1>
        <p className="mt-1 text-sm text-charcoal/60">The 200 most recent admin actions, newest first.</p>
      </div>

      <div className="overflow-x-auto bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-charcoal text-ivory">
            <tr>
              <th className="px-4 py-3 font-semibold">When</th>
              <th className="px-4 py-3 font-semibold">Who</th>
              <th className="px-4 py-3 font-semibold">Action</th>
              <th className="px-4 py-3 font-semibold">Target</th>
              <th className="px-4 py-3 font-semibold">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {logs.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-charcoal/60">No activity yet.</td>
              </tr>
            )}
            {logs.map((log) => (
              <tr key={String(log._id)}>
                <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(log.createdAt)}</td>
                <td className="px-4 py-3">{log.adminEmail}</td>
                <td className="px-4 py-3 font-mono text-xs">{log.action}</td>
                <td className="px-4 py-3">{log.target || "—"}</td>
                <td className="px-4 py-3 text-charcoal/80">{log.details || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
