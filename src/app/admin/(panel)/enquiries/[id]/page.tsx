import { notFound } from "next/navigation";
import Link from "next/link";
import { requirePermission } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { connectToDatabase } from "@/lib/mongodb";
import { getActiveAdminNames } from "@/lib/queries/users";
import { ENQUIRY_STATUSES } from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/utils";
import { CustomerEnquiry } from "@/models/CustomerEnquiry";
import { deleteEnquiryAction, updateEnquiryAction } from "@/app/admin/actions/leads";
import StatusBadge from "@/components/admin/StatusBadge";
import LeadUpdateForm from "@/components/admin/LeadUpdateForm";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";

export const metadata = { title: "Customer enquiry" };

export default async function EnquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requirePermission("leads:view");
  const { id } = await params;

  await connectToDatabase();
  const item = await CustomerEnquiry.findOne({ enquiryId: id }).lean();
  if (!item) notFound();

  const assignees = await getActiveAdminNames();
  const canUpdate = can(admin.role, "leads:update");
  const canDelete = can(admin.role, "leads:delete");

  const fields: [string, string][] = [
    ["Name", item.name],
    ["Phone", item.phone],
    ["Email", item.email || "—"],
    ["City", item.city || "—"],
    ["Interested in", item.category ?? "—"],
    ["Message", item.message || "—"],
    ["Consent given", item.consent?.givenAt ? `Yes, ${formatDateTime(item.consent.givenAt)}` : "No"],
    ["Received", formatDateTime(item.createdAt)],
  ];

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/enquiries" className="text-sm underline">← All enquiries</Link>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <h1 className="font-heading text-3xl font-bold">{item.name}</h1>
          <StatusBadge status={item.status} />
        </div>
        <p className="mt-1 text-sm text-charcoal/60">Enquiry {item.enquiryId}</p>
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
        <h2 className="mb-5 font-heading text-xl font-bold">Manage enquiry</h2>
        <LeadUpdateForm
          statuses={ENQUIRY_STATUSES}
          currentStatus={item.status}
          assignees={assignees}
          currentAssignee={item.assignedTo ?? ""}
          currentFollowUp={item.followUpDate ? item.followUpDate.toISOString().slice(0, 10) : ""}
          action={updateEnquiryAction.bind(null, item.enquiryId)}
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
          <h2 className="font-heading text-xl font-bold">Delete enquiry</h2>
          <p className="mt-2 text-sm text-charcoal/70">Permanently removes this record. This cannot be undone. Action is logged.</p>
          <form action={deleteEnquiryAction.bind(null, item.enquiryId)} className="mt-4">
            <ConfirmSubmit message="Delete this enquiry permanently?">Delete enquiry</ConfirmSubmit>
          </form>
        </section>
      )}

      <p className="text-xs text-charcoal/50">Last updated {formatDate(item.updatedAt)}</p>
    </div>
  );
}
