import { notFound } from "next/navigation";
import Link from "next/link";
import { requirePermission } from "@/lib/auth/guards";
import { connectToDatabase } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { deleteProductAction } from "@/app/admin/actions/content";
import ProductEditor from "@/components/admin/ProductEditor";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("content:manage");
  const { id } = await params;

  await connectToDatabase();
  const product = await Product.findById(id).lean();
  if (!product) notFound();
  const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).select("name slug").lean();

  return (
    <div className="space-y-6">
      <Link href="/admin/products" className="text-sm underline">← Products</Link>
      <h1 className="font-heading text-3xl font-bold">{product.name}</h1>
      <div className="bg-white p-6">
        <ProductEditor
          id={String(product._id)}
          categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
          values={{
            name: product.name,
            slug: product.slug,
            categorySlug: product.categorySlug,
            description: product.description,
            dimensions: product.dimensions,
            finish: product.finish,
            colour: product.colour,
            material: product.material,
            productCode: product.productCode ?? "",
            application: product.application,
            seoTitle: product.seoTitle,
            seoDescription: product.seoDescription,
            imageUrls: product.images.map((image) => image.url).join("\n"),
            featured: product.featured,
            published: product.published,
          }}
        />
      </div>
      <div className="bg-white p-6">
        <h2 className="font-heading text-lg font-bold">Delete product</h2>
        <p className="mt-2 text-sm text-charcoal/70">Removes the product from the catalogue permanently.</p>
        <form action={deleteProductAction.bind(null, String(product._id))} className="mt-4">
          <ConfirmSubmit message={`Delete ${product.name}?`}>Delete product</ConfirmSubmit>
        </form>
      </div>
    </div>
  );
}
