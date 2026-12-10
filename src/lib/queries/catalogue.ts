import { connectToDatabase } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Outlet } from "@/models/Outlet";

export async function getPublicCategories() {
  await connectToDatabase();
  return Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).select("name slug description").lean();
}

export async function getPublishedProducts(categorySlug?: string) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { published: true };
  if (categorySlug) filter.categorySlug = categorySlug;
  return Product.find(filter).sort({ featured: -1, name: 1 }).select("name slug categorySlug description images finish colour material").lean();
}

export async function getPublishedProduct(slug: string) {
  await connectToDatabase();
  return Product.findOne({ slug, published: true }).lean();
}

export async function getActiveOutlets() {
  await connectToDatabase();
  return Outlet.find({ isActive: true }).sort({ name: 1 }).lean();
}
