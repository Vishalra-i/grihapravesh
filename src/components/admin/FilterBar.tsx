type Option = { value: string; label: string };

type Props = {
  q?: string;
  status?: string;
  statusOptions: string[];
  investment?: string;
  investmentOptions?: Option[];
};

const field = "border border-charcoal/20 bg-white px-3 py-2 text-sm";

export default function FilterBar({ q, status, statusOptions, investment, investmentOptions }: Props) {
  return (
    <form method="get" className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-xs font-semibold">
        Search
        <input name="q" defaultValue={q} placeholder="Name, phone, city or ID" className={`${field} w-64`} />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">
        Status
        <select name="status" defaultValue={status ?? ""} className={field}>
          <option value="">All statuses</option>
          {statusOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      {investmentOptions && (
        <label className="flex flex-col gap-1 text-xs font-semibold">
          Investment
          <select name="investment" defaultValue={investment ?? ""} className={field}>
            <option value="">All ranges</option>
            {investmentOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      )}
      <button type="submit" className="bg-charcoal px-4 py-2 text-sm font-semibold text-ivory">
        Apply
      </button>
    </form>
  );
}
