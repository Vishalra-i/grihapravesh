import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { toCsv } from "@/lib/csv";
import { logActivity } from "@/lib/audit";
import { connectToDatabase } from "@/lib/mongodb";
import { buildFranchiseFilter } from "@/lib/queries/leads";
import { INVESTMENT_CAPACITY_LABELS } from "@/lib/constants";
import { FranchiseApplication } from "@/models/FranchiseApplication";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.mustChangePassword || !can(admin.role, "leads:export")) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const url = new URL(request.url);
  const filter = buildFranchiseFilter({
    q: url.searchParams.get("q") ?? undefined,
    status: url.searchParams.get("status") ?? undefined,
    investment: url.searchParams.get("investment") ?? undefined,
  });

  await connectToDatabase();
  const rows = await FranchiseApplication.find(filter).sort({ createdAt: -1 }).limit(10000).lean();

  await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "export_franchise", details: `${rows.length} rows` });

  const csv = toCsv(
    ["Application ID", "Date", "Name", "Phone", "Email", "City", "Preferred location", "State", "Investment", "Own commercial property", "Experience", "Message", "Status", "Assigned to", "Follow-up"],
    rows.map((row) => [
      row.applicationId,
      row.createdAt?.toISOString() ?? "",
      row.fullName,
      row.phone,
      row.email,
      row.currentCity,
      row.preferredLocation,
      row.state,
      INVESTMENT_CAPACITY_LABELS[row.investmentCapacity as keyof typeof INVESTMENT_CAPACITY_LABELS] ?? row.investmentCapacity,
      row.ownsCommercialProperty ? "Yes" : "No",
      row.businessExperience,
      row.message,
      row.status,
      row.assignedTo,
      row.followUpDate ? row.followUpDate.toISOString().slice(0, 10) : "",
    ]),
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="franchise-applications-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
