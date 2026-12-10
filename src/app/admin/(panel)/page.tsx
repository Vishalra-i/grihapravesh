import Link from "next/link";
import { getDashboardData } from "@/lib/queries/dashboard";
import { requireAdmin } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { FRANCHISE_STATUSES, ENQUIRY_STATUSES } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import StatusBadge from "@/components/admin/StatusBadge";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const admin = await requireAdmin();
  const { denied } = await searchParams;
  const canSeeLeads = can(admin.role, "leads:view");

  if (!canSeeLeads) {
    return (
      <div>
        <h1 className="font-heading text-3xl font-bold">Welcome, {admin.name}</h1>
        <p className="mt-4 text-charcoal/70">Your role does not include lead management. Website content tools will appear here when they are built.</p>
      </div>
    );
  }

  const data = await getDashboardData();
  const statusCount = (list: { _id: string; count: number }[], status: string) => list.find((item) => item._id === status)?.count ?? 0;
  const maxDay = Math.max(1, ...data.days.map((day) => day.count));
  const maxCity = Math.max(1, ...data.franchiseByCity.map((city) => city.count));

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-heading text-3xl font-bold">Dashboard</h1>
        <p className="mt-1 text-sm text-charcoal/60">Live figures from the database.</p>
        {denied && <p className="mt-4 bg-red-50 p-3 text-sm text-red-800">You do not have permission to open that page.</p>}
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Franchise applications" value={data.totalFranchise} hint={`${data.newFranchiseThisWeek} in the last 7 days`} href="/admin/franchise-applications" />
        <Stat label="New franchise (status)" value={statusCount(data.franchiseByStatus, "New")} hint="Awaiting first contact" href="/admin/franchise-applications?status=New" />
        <Stat label="Customer enquiries" value={data.totalEnquiries} hint={`${data.newEnquiriesThisWeek} in the last 7 days`} href="/admin/enquiries" />
        <Stat label="New enquiries (status)" value={statusCount(data.enquiryByStatus, "New")} hint="Awaiting first contact" href="/admin/enquiries?status=New" />
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <Card title="Franchise applications, last 14 days">
          <div className="flex h-40 items-end gap-1.5">
            {data.days.map((day) => (
              <div key={day.day} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${day.day}: ${day.count}`}>
                <div className="w-full bg-gold" style={{ height: `${(day.count / maxDay) * 100}%`, minHeight: day.count ? "4px" : "0" }} />
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-charcoal/60">Hover a bar for the exact count. Dates are in IST.</p>
        </Card>

        <Card title="Franchise status distribution">
          <ul className="space-y-3">
            {FRANCHISE_STATUSES.map((status) => {
              const count = statusCount(data.franchiseByStatus, status);
              const total = Math.max(1, data.totalFranchise);
              return (
                <li key={status} className="text-sm">
                  <div className="flex justify-between">
                    <span>{status}</span>
                    <span className="font-semibold">{count}</span>
                  </div>
                  <div className="mt-1 h-2 bg-charcoal/10">
                    <div className="h-2 bg-charcoal" style={{ width: `${(count / total) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card title="Applications by city (top 6)">
          {data.franchiseByCity.length === 0 ? (
            <p className="text-sm text-charcoal/60">No applications yet.</p>
          ) : (
            <ul className="space-y-3">
              {data.franchiseByCity.map((city) => (
                <li key={city._id} className="text-sm">
                  <div className="flex justify-between">
                    <span>{city._id || "Not given"}</span>
                    <span className="font-semibold">{city.count}</span>
                  </div>
                  <div className="mt-1 h-2 bg-charcoal/10">
                    <div className="h-2 bg-gold" style={{ width: `${(city.count / maxCity) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Enquiry status distribution">
          <ul className="space-y-2 text-sm">
            {ENQUIRY_STATUSES.map((status) => (
              <li key={status} className="flex justify-between border-b border-charcoal/10 pb-2">
                <span>{status}</span>
                <span className="font-semibold">{statusCount(data.enquiryByStatus, status)}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Recent franchise applications">
          <ul className="divide-y divide-charcoal/10 text-sm">
            {data.recentFranchise.length === 0 && <li className="py-3 text-charcoal/60">No applications yet.</li>}
            {data.recentFranchise.map((item) => (
              <li key={item.applicationId} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <Link href={`/admin/franchise-applications/${item.applicationId}`} className="font-semibold hover:underline">
                    {item.fullName}
                  </Link>
                  <p className="text-xs text-charcoal/60">{item.currentCity} · {formatDate(item.createdAt)}</p>
                </div>
                <StatusBadge status={item.status} />
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Recent customer enquiries">
          <ul className="divide-y divide-charcoal/10 text-sm">
            {data.recentEnquiries.length === 0 && <li className="py-3 text-charcoal/60">No enquiries yet.</li>}
            {data.recentEnquiries.map((item) => (
              <li key={item.enquiryId} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <Link href={`/admin/enquiries/${item.enquiryId}`} className="font-semibold hover:underline">
                    {item.name}
                  </Link>
                  <p className="text-xs text-charcoal/60">{item.category ?? "No category"} · {formatDate(item.createdAt)}</p>
                </div>
                <StatusBadge status={item.status} />
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </div>
  );
}

function Stat({ label, value, hint, href }: { label: string; value: number; hint: string; href: string }) {
  return (
    <Link href={href} className="block bg-white p-6 hover:shadow-md">
      <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/60">{label}</p>
      <p className="mt-2 font-heading text-4xl font-bold">{value}</p>
      <p className="mt-2 text-xs text-charcoal/60">{hint}</p>
    </Link>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white p-6">
      <h2 className="mb-4 font-heading text-lg font-bold">{title}</h2>
      {children}
    </div>
  );
}
