import { notFound } from "next/navigation";
import Link from "next/link";
import { requirePermission } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { connectToDatabase } from "@/lib/mongodb";
import { getActiveAdminNames } from "@/lib/queries/users";
import { FRANCHISE_STATUSES, INVESTMENT_CAPACITY_LABELS } from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/utils";
import { FranchiseApplication } from "@/models/FranchiseApplication";
import { deleteFranchiseApplicationAction, updateFranchiseApplicationAction } from "@/app/admin/actions/leads";
import StatusBadge from "@/components/admin/StatusBadge";
import LeadUpdateForm from "@/components/admin/LeadUpdateForm";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";

export const metadata = { title: "Franchise application" };

export default async function FranchiseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requirePermission("leads:view");
  const { id } = await params;

  await connectToDatabase();
  const item = await FranchiseApplication.findOne({ applicationId: id }).lean();
  if (!item) notFound();

  const assignees = await getActiveAdminNames();
  const canUpdate = can(admin.role, "leads:update");
  const canDelete = can(admin.role, "leads:delete");

  const fields: [string, string][] = [
    ["Full name", item.fullName],
    ["Phone", item.phone],
    ["Email", item.email],
    ["Current city", item.currentCity],
    ["Preferred location", item.preferredLocation],
    ["State", item.state],
    ["Investment capacity", INVESTMENT_CAPACITY_LABELS[item.investmentCapacity as keyof typeof INVESTMENT_CAPACITY_LABELS]],
    ["Owns commercial property", item.ownsCommercialProperty ? "Yes" : "No"],
    ["Business experience", item.businessExperience || "—"],
    ["Additional information", item.message || "—"],
    ["Consent given", item.consent?.givenAt ? `Yes, ${formatDateTime(item.consent.givenAt)}` : "No"],
    ["Received", formatDateTime(item.createdAt)],
  ];

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/franchise-applications" className="text-sm underline">← All applications</Link>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <h1 className="font-heading text-3xl font-bold">{item.fullName}</h1>
          <StatusBadge status={item.status} />
        </div>
        <p className="mt-1 text-sm text-charcoal/60">Application {item.applicationId}</p>
      </div>

      <section className="grid gap-6 bg-white p-6 md:grid-cols-2">
        {fields.map(([label, value]) => (
          <div key={label}>
            <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/60">{label}</p>
            <p className="mt-1 whitespace-pre-line">{value}</p>
          </div>
        ))}
      </section>

      <section className="bg-white p-6">
        <h2 className="mb-5 font-heading text-xl font-bold">Manage application</h2>
        <LeadUpdateForm
          statuses={FRANCHISE_STATUSES}
          currentStatus={item.status}
          assignees={assignees}
          currentAssignee={item.assignedTo ?? ""}
          currentFollowUp={item.followUpDate ? item.followUpDate.toISOString().slice(0, 10) : ""}
          action={updateFranchiseApplicationAction.bind(null, item.applicationId)}
          canUpdate={canUpdate}
        />
      </section>

      <section className="bg-white p-6">
        <h2 className="mb-4 font-heading text-xl font-bold">Private notes</h2>
        {item.adminNotes.length === 0 && <p className="text-sm text-charcoal/60">No notes yet.</p>}
        <ul className="space-y-4">
          {[...item.adminNotes].reverse().map((note) => (
            <li key={String(note._id)} className="border-l-2 border-gold pl-4 text-sm">
              <p>{note.text}</p>
              <p className="mt-1 text-xs text-charcoal/60">{note.author || "Unknown"} · {formatDateTime(note.createdAt)}</p>
            </li>
          ))}
        </ul>
      </section>

      {canDelete && (
        <section className="bg-white p-6">
          <h2 className="font-heading text-xl font-bold">Delete application</h2>
          <p className="mt-2 text-sm text-charcoal/70">Permanently removes this record. This cannot be undone. Action is logged.</p>
          <form action={deleteFranchiseApplicationAction.bind(null, item.applicationId)} className="mt-4">
            <ConfirmSubmit message="Delete this application permanently?">Delete application</ConfirmSubmit>
          </form>
        </section>
      )}

      <p className="text-xs text-charcoal/50">Last updated {formatDate(item.updatedAt)}</p>
    </div>
  );
}
