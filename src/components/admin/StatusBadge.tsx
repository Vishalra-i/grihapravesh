const TONES: Record<string, string> = {
  New: "bg-gold/20 text-charcoal",
  Contacted: "bg-stone/20 text-charcoal",
  Qualified: "bg-emerald-100 text-emerald-900",
  "Under Discussion": "bg-sky-100 text-sky-900",
  "Site Evaluation": "bg-sky-100 text-sky-900",
  Approved: "bg-emerald-600 text-white",
  Rejected: "bg-red-100 text-red-900",
  "On Hold": "bg-amber-100 text-amber-900",
  "In Progress": "bg-sky-100 text-sky-900",
  Converted: "bg-emerald-600 text-white",
  Closed: "bg-charcoal/10 text-charcoal/70",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-block whitespace-nowrap px-2.5 py-1 text-xs font-semibold ${TONES[status] ?? "bg-charcoal/10"}`}>
      {status}
    </span>
  );
}
