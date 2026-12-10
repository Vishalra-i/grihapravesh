import Link from "next/link";
import { requirePermission } from "@/lib/auth/guards";
import { connectToDatabase } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import ProductEditor from "@/components/admin/ProductEditor";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  await requirePermission("content:manage");
  await connectToDatabase();
  const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).select("name slug").lean();

  return (
    <div className="space-y-6">
      <Link href="/admin/products" className="text-sm underline">← Products</Link>
      <h1 className="font-heading text-3xl font-bold">New product</h1>
      <div className="bg-white p-6">
        <ProductEditor id="new" categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
      </div>
    </div>
  );
}
