import Link from "next/link";

type Props = {
  basePath: string;
  params: Record<string, string | undefined>;
  page: number;
  totalPages: number;
};

export default function Pagination({ basePath, params, page, totalPages }: Props) {
  if (totalPages <= 1) return null;

  function hrefFor(target: number) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value) search.set(key, value);
    }
    search.set("page", String(target));
    return `${basePath}?${search.toString()}`;
  }

  return (
    <nav className="mt-6 flex items-center justify-between text-sm" aria-label="Pagination">
      {page > 1 ? <Link href={hrefFor(page - 1)} className="font-semibold underline">Previous</Link> : <span />}
      <span className="text-charcoal/60">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? <Link href={hrefFor(page + 1)} className="font-semibold underline">Next</Link> : <span />}
    </nav>
  );
}
