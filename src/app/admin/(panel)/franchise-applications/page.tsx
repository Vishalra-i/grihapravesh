import Link from "next/link";
import { requirePermission } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { connectToDatabase } from "@/lib/mongodb";
import { buildFranchiseFilter } from "@/lib/queries/leads";
import { FRANCHISE_STATUSES, INVESTMENT_CAPACITY, INVESTMENT_CAPACITY_LABELS } from "@/lib/constants";
import { PAGE_SIZE, formatDate, parsePage } from "@/lib/utils";
import { FranchiseApplication } from "@/models/FranchiseApplication";
import StatusBadge from "@/components/admin/StatusBadge";
import FilterBar from "@/components/admin/FilterBar";
import Pagination from "@/components/admin/Pagination";

export const metadata = { title: "Franchise applications" };

type SearchParams = { q?: string; status?: string; investment?: string; page?: string };

export default async function FranchiseListPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requirePermission("leads:view");
  const params = await searchParams;
  const page = parsePage(params.page);

  await connectToDatabase();
  const filter = buildFranchiseFilter(params);
  const [items, total] = await Promise.all([
    FranchiseApplication.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .select("applicationId fullName phone currentCity state investmentCapacity status assignedTo followUpDate createdAt")
      .lean(),
    FranchiseApplication.countDocuments(filter),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Franchise applications</h1>
          <p className="mt-1 text-sm text-charcoal/60">{total} matching records</p>
        </div>
        {can(admin.role, "leads:export") && (
          <a
            href={`/admin/export/franchise-applications?${new URLSearchParams({ q: params.q ?? "", status: params.status ?? "", investment: params.investment ?? "" }).toString()}`}
            className="border border-charcoal px-4 py-2 text-sm font-semibold hover:bg-charcoal hover:text-ivory"
          >
            Export CSV
          </a>
        )}
      </div>

      <FilterBar
        q={params.q}
        status={params.status}
        statusOptions={[...FRANCHISE_STATUSES]}
        investment={params.investment}
        investmentOptions={INVESTMENT_CAPACITY.map((key) => ({ value: key, label: INVESTMENT_CAPACITY_LABELS[key] }))}
      />

      <div className="overflow-x-auto bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-charcoal text-ivory">
            <tr>
              <th className="px-4 py-3 font-semibold">Application</th>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Phone</th>
              <th className="px-4 py-3 font-semibold">City</th>
              <th className="px-4 py-3 font-semibold">Investment</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Assigned</th>
              <th className="px-4 py-3 font-semibold">Received</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {items.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-charcoal/60">No applications match these filters.</td>
              </tr>
            )}
            {items.map((item) => (
              <tr key={item.applicationId} className="hover:bg-ivory/60">
                <td className="px-4 py-3">
                  <Link href={`/admin/franchise-applications/${item.applicationId}`} className="font-semibold underline">
                    {item.applicationId}
                  </Link>
                </td>
                <td className="px-4 py-3">{item.fullName}</td>
                <td className="px-4 py-3 whitespace-nowrap">{item.phone}</td>
                <td className="px-4 py-3">{item.currentCity}, {item.state}</td>
                <td className="px-4 py-3">{INVESTMENT_CAPACITY_LABELS[item.investmentCapacity as keyof typeof INVESTMENT_CAPACITY_LABELS]}</td>
                <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                <td className="px-4 py-3">{item.assignedTo || "—"}</td>
                <td className="px-4 py-3 whitespace-nowrap">{formatDate(item.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        basePath="/admin/franchise-applications"
        params={{ q: params.q, status: params.status, investment: params.investment }}
        page={page}
        totalPages={totalPages}
      />
    </div>
  );
}
