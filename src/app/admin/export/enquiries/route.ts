import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { toCsv } from "@/lib/csv";
import { logActivity } from "@/lib/audit";
import { connectToDatabase } from "@/lib/mongodb";
import { buildEnquiryFilter } from "@/lib/queries/leads";
import { CustomerEnquiry } from "@/models/CustomerEnquiry";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.mustChangePassword || !can(admin.role, "leads:export")) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const url = new URL(request.url);
  const filter = buildEnquiryFilter({
    q: url.searchParams.get("q") ?? undefined,
    status: url.searchParams.get("status") ?? undefined,
  });

  await connectToDatabase();
  const rows = await CustomerEnquiry.find(filter).sort({ createdAt: -1 }).limit(10000).lean();

  await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "export_enquiries", details: `${rows.length} rows` });

  const csv = toCsv(
    ["Enquiry ID", "Date", "Name", "Phone", "Email", "City", "Interested in", "Message", "Status", "Assigned to", "Follow-up"],
    rows.map((row) => [
      row.enquiryId,
      row.createdAt?.toISOString() ?? "",
      row.name,
      row.phone,
      row.email,
      row.city,
      row.category ?? "",
      row.message,
      row.status,
      row.assignedTo,
      row.followUpDate ? row.followUpDate.toISOString().slice(0, 10) : "",
    ]),
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="customer-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
