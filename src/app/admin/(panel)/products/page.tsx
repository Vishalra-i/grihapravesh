import Link from "next/link";
import { requirePermission } from "@/lib/auth/guards";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";

export const metadata = { title: "Products" };

export default async function ProductsPage() {
  await requirePermission("content:manage");
  await connectToDatabase();
  const products = await Product.find().sort({ updatedAt: -1 }).select("name slug categorySlug published featured images updatedAt").lean();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Products</h1>
          <p className="mt-1 text-sm text-charcoal/60">{products.length} products. Unpublished items are hidden from the website.</p>
        </div>
        <Link href="/admin/products/new" className="bg-charcoal px-4 py-2 text-sm font-semibold text-ivory">New product</Link>
      </div>

      <div className="overflow-x-auto bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-charcoal text-ivory">
            <tr>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Images</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {products.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-charcoal/60">No products yet.</td></tr>
            )}
            {products.map((product) => (
              <tr key={String(product._id)}>
                <td className="px-4 py-3">
                  <p className="font-semibold">{product.name}</p>
                  <p className="text-xs text-charcoal/50">/products/{product.slug}</p>
                </td>
                <td className="px-4 py-3">{product.categorySlug}</td>
                <td className="px-4 py-3">{product.images.length}</td>
                <td className="px-4 py-3">
                  {product.published ? <span className="font-semibold text-emerald-700">Published</span> : <span className="text-charcoal/60">Draft</span>}
                  {product.featured && <span className="ml-2 text-xs font-semibold text-gold">Featured</span>}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/products/${String(product._id)}`} className="font-semibold underline">Edit</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
