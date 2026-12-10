import Link from "next/link";
import { requirePermission } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { connectToDatabase } from "@/lib/mongodb";
import { buildEnquiryFilter } from "@/lib/queries/leads";
import { ENQUIRY_STATUSES } from "@/lib/constants";
import { PAGE_SIZE, formatDate, parsePage } from "@/lib/utils";
import { CustomerEnquiry } from "@/models/CustomerEnquiry";
import StatusBadge from "@/components/admin/StatusBadge";
import FilterBar from "@/components/admin/FilterBar";
import Pagination from "@/components/admin/Pagination";

export const metadata = { title: "Customer enquiries" };

type SearchParams = { q?: string; status?: string; page?: string };

export default async function EnquiriesListPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requirePermission("leads:view");
  const params = await searchParams;
  const page = parsePage(params.page);

  await connectToDatabase();
  const filter = buildEnquiryFilter(params);
  const [items, total] = await Promise.all([
    CustomerEnquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .select("enquiryId name phone city category status assignedTo createdAt")
      .lean(),
    CustomerEnquiry.countDocuments(filter),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Customer enquiries</h1>
          <p className="mt-1 text-sm text-charcoal/60">{total} matching records</p>
        </div>
        {can(admin.role, "leads:export") && (
          <a
            href={`/admin/export/enquiries?${new URLSearchParams({ q: params.q ?? "", status: params.status ?? "" }).toString()}`}
            className="border border-charcoal px-4 py-2 text-sm font-semibold hover:bg-charcoal hover:text-ivory"
          >
            Export CSV
          </a>
        )}
      </div>

      <FilterBar q={params.q} status={params.status} statusOptions={[...ENQUIRY_STATUSES]} />

      <div className="overflow-x-auto bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-charcoal text-ivory">
            <tr>
              <th className="px-4 py-3 font-semibold">Enquiry</th>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Phone</th>
              <th className="px-4 py-3 font-semibold">City</th>
              <th className="px-4 py-3 font-semibold">Interested in</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Assigned</th>
              <th className="px-4 py-3 font-semibold">Received</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {items.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-charcoal/60">No enquiries match these filters.</td>
              </tr>
            )}
            {items.map((item) => (
              <tr key={item.enquiryId} className="hover:bg-ivory/60">
                <td className="px-4 py-3">
                  <Link href={`/admin/enquiries/${item.enquiryId}`} className="font-semibold underline">
                    {item.enquiryId}
                  </Link>
                </td>
                <td className="px-4 py-3">{item.name}</td>
                <td className="px-4 py-3 whitespace-nowrap">{item.phone}</td>
                <td className="px-4 py-3">{item.city || "—"}</td>
                <td className="px-4 py-3">{item.category ?? "—"}</td>
                <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                <td className="px-4 py-3">{item.assignedTo || "—"}</td>
                <td className="px-4 py-3 whitespace-nowrap">{formatDate(item.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination basePath="/admin/enquiries" params={{ q: params.q, status: params.status }} page={page} totalPages={totalPages} />
    </div>
  );
}
