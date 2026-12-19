"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { requirePermission } from "@/lib/auth/guards";
import { requireSuperAdmin } from "@/lib/auth/store";
import { connectToDatabase } from "@/lib/mongodb";
import { logActivity } from "@/lib/audit";
import { slugify } from "@/lib/slug";
import {
  parseUrlLines, productSchema, categorySchema, outletSchema, settingsSchema, splitPhones,
  bannerSchema, collectionSchema, gallerySchema,
} from "@/lib/content-validators";
import { Banner } from "@/models/Banner";
import { Collection } from "@/models/Collection";
import { GalleryItem } from "@/models/GalleryItem";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Outlet } from "@/models/Outlet";
import { SiteSetting } from "@/models/SiteSetting";
import type { FormState } from "@/app/admin/actions/auth";

const str = (formData: FormData, key: string) => String(formData.get(key) ?? "");
const bool = (formData: FormData, key: string) => formData.get(key) === "on";

function firstIssue(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? "Check the highlighted values.";
}

function validId(id: string): boolean {
  return mongoose.isValidObjectId(id);
}

// ---------- Categories ----------

export async function saveCategoryAction(id: string, _previous: FormState, formData: FormData): Promise<FormState> {
  const admin = await requirePermission("content:manage");

  const parsed = categorySchema.safeParse({
    name: str(formData, "name"),
    description: str(formData, "description"),
    sortOrder: str(formData, "sortOrder") || "0",
    isActive: bool(formData, "isActive"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  await connectToDatabase();
  const slug = slugify(parsed.data.name);
  if (!slug) return { error: "The name must contain letters or numbers." };

  if (id && validId(id)) {
    const clash = await Category.findOne({ slug, _id: { $ne: id } }).lean();
    if (clash) return { error: "Another category already uses this name." };
    await Category.updateOne({ _id: id }, { ...parsed.data, slug });
    await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "category_updated", target: slug });
  } else {
    if (await Category.exists({ slug })) return { error: "A category with this name already exists." };
    await Category.create({ ...parsed.data, slug });
    await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "category_created", target: slug });
  }

  revalidatePath("/admin/categories");
  revalidatePath("/products");
  return { success: "Saved." };
}

export async function deleteCategoryAction(id: string): Promise<void> {
  const admin = await requirePermission("content:manage");
  if (!validId(id)) redirect("/admin/categories");

  await connectToDatabase();
  const category = await Category.findById(id).lean();
  if (category) {
    const inUse = await Product.countDocuments({ categorySlug: category.slug });
    if (inUse === 0) {
      await Category.deleteOne({ _id: id });
      await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "category_deleted", target: category.slug });
    }
  }
  redirect("/admin/categories");
}

// ---------- Products ----------

export async function saveProductAction(id: string, _previous: FormState, formData: FormData): Promise<FormState> {
  const admin = await requirePermission("content:manage");

  const parsed = productSchema.safeParse({
    name: str(formData, "name"),
    slug: str(formData, "slug"),
    categorySlug: str(formData, "categorySlug"),
    description: str(formData, "description"),
    dimensions: str(formData, "dimensions"),
    finish: str(formData, "finish"),
    colour: str(formData, "colour"),
    material: str(formData, "material"),
    productCode: str(formData, "productCode"),
    application: str(formData, "application"),
    seoTitle: str(formData, "seoTitle"),
    seoDescription: str(formData, "seoDescription"),
    featured: bool(formData, "featured"),
    published: bool(formData, "published"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const images = parseUrlLines(str(formData, "imageUrls"));
  if ("error" in images) return { error: images.error };

  await connectToDatabase();
  const category = await Category.findOne({ slug: parsed.data.categorySlug }).lean();
  if (!category) return { error: "Choose a valid category." };

  const slug = slugify(parsed.data.slug || parsed.data.name);
  if (!slug) return { error: "The product needs a name that can form a web address." };

  const clash = await Product.findOne({ slug, ...(validId(id) ? { _id: { $ne: id } } : {}) }).lean();
  if (clash) return { error: "Another product already uses this web address. Change the slug." };

  const code = parsed.data.productCode.toUpperCase();
  if (code) {
    const codeClash = await Product.findOne({ productCode: code, ...(validId(id) ? { _id: { $ne: id } } : {}) }).lean();
    if (codeClash) return { error: `Product code ${code} is already used by another product.` };
  }

  const values = {
    ...parsed.data,
    productCode: code || undefined,
    slug,
    images: images.urls.map((url) => ({ url, alt: parsed.data.name })),
  };

  if (validId(id)) {
    await Product.updateOne({ _id: id }, values);
    await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "product_updated", target: slug, details: values.published ? "published" : "unpublished" });
  } else {
    await Product.create(values);
    await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "product_created", target: slug });
  }

  revalidatePath("/products");
  revalidatePath(`/products/${slug}`);
  redirect("/admin/products");
}

export async function deleteProductAction(id: string): Promise<void> {
  const admin = await requirePermission("content:manage");
  if (!validId(id)) redirect("/admin/products");

  await connectToDatabase();
  const deleted = await Product.findByIdAndDelete(id).lean();
  if (deleted) {
    await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "product_deleted", target: deleted.slug });
    revalidatePath("/products");
  }
  redirect("/admin/products");
}

// ---------- Outlets ----------

export async function saveOutletAction(id: string, _previous: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireSuperAdmin();

  const parsed = outletSchema.safeParse({
    name: str(formData, "name"),
    city: str(formData, "city"),
    state: str(formData, "state"),
    address: str(formData, "address"),
    phones: str(formData, "phones"),
    hours: str(formData, "hours"),
    mapsUrl: str(formData, "mapsUrl"),
    isActive: bool(formData, "isActive"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  await connectToDatabase();
  const slug = slugify(parsed.data.name);
  const values = { ...parsed.data, phones: splitPhones(parsed.data.phones), slug };

  if (validId(id)) {
    const clash = await Outlet.findOne({ slug, _id: { $ne: id } }).lean();
    if (clash) return { error: "Another outlet already uses this name." };
    await Outlet.updateOne({ _id: id }, values);
    await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "outlet_updated", target: slug });
  } else {
    if (await Outlet.exists({ slug })) return { error: "An outlet with this name already exists." };
    await Outlet.create(values);
    await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "outlet_created", target: slug });
  }

  revalidatePath("/outlets");
  return { success: "Saved." };
}

// ---------- Website settings ----------

export async function saveSettingsAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const admin = await requirePermission("content:manage");

  const parsed = settingsSchema.safeParse({
    heroHeading: str(formData, "heroHeading"),
    heroDescription: str(formData, "heroDescription"),
    heroImageUrl: str(formData, "heroImageUrl"),
    contactEmail: str(formData, "contactEmail"),
    contactPhone: str(formData, "contactPhone"),
    whatsappNumber: str(formData, "whatsappNumber"),
    website: str(formData, "website"),
    instagramUrl: str(formData, "instagramUrl"),
    facebookUrl: str(formData, "facebookUrl"),
    footerText: str(formData, "footerText"),
    seoTitle: str(formData, "seoTitle"),
    seoDescription: str(formData, "seoDescription"),
    aboutTitle: str(formData, "aboutTitle"),
    aboutBody: str(formData, "aboutBody"),
    franchiseIntro: str(formData, "franchiseIntro"),
    whyItems: [1, 2, 3, 4].map((n) => ({ title: str(formData, `why${n}Title`), text: str(formData, `why${n}Text`) })),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  await connectToDatabase();
  await SiteSetting.updateOne({ key: "main" }, { $set: parsed.data }, { upsert: true });
  await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "settings_updated" });

  revalidatePath("/", "layout");
  return { success: "Website content saved." };
}

// ---------- Homepage banners ----------

export async function saveBannerAction(id: string, _previous: FormState, formData: FormData): Promise<FormState> {
  const admin = await requirePermission("content:manage");
  const parsed = bannerSchema.safeParse({
    message: str(formData, "message"),
    linkLabel: str(formData, "linkLabel"),
    linkUrl: str(formData, "linkUrl"),
    sortOrder: str(formData, "sortOrder") || "0",
    isActive: bool(formData, "isActive"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  await connectToDatabase();
  if (validId(id)) {
    await Banner.updateOne({ _id: id }, parsed.data);
  } else {
    await Banner.create(parsed.data);
  }
  await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "banner_saved", target: parsed.data.message.slice(0, 60) });
  revalidatePath("/", "layout");
  return { success: "Saved." };
}

export async function deleteBannerAction(id: string): Promise<void> {
  const admin = await requirePermission("content:manage");
  if (validId(id)) {
    await connectToDatabase();
    const removed = await Banner.findByIdAndDelete(id).lean();
    if (removed) await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "banner_deleted", target: removed.message.slice(0, 60) });
  }
  revalidatePath("/", "layout");
  redirect("/admin/banners");
}

// ---------- Featured collections ----------

export async function saveCollectionAction(id: string, _previous: FormState, formData: FormData): Promise<FormState> {
  const admin = await requirePermission("content:manage");
  const parsed = collectionSchema.safeParse({
    name: str(formData, "name"),
    description: str(formData, "description"),
    imageUrl: str(formData, "imageUrl"),
    linkUrl: str(formData, "linkUrl"),
    showOnHome: bool(formData, "showOnHome"),
    sortOrder: str(formData, "sortOrder") || "0",
    isActive: bool(formData, "isActive"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  await connectToDatabase();
  const slug = slugify(parsed.data.name);
  if (!slug) return { error: "The name must contain letters or numbers." };

  if (validId(id)) {
    if (await Collection.exists({ slug, _id: { $ne: id } })) return { error: "Another collection already uses this name." };
    await Collection.updateOne({ _id: id }, { ...parsed.data, slug });
  } else {
    if (await Collection.exists({ slug })) return { error: "A collection with this name already exists." };
    await Collection.create({ ...parsed.data, slug });
  }
  await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "collection_saved", target: slug });
  revalidatePath("/", "layout");
  revalidatePath("/collections");
  return { success: "Saved." };
}

export async function deleteCollectionAction(id: string): Promise<void> {
  const admin = await requirePermission("content:manage");
  if (validId(id)) {
    await connectToDatabase();
    const removed = await Collection.findByIdAndDelete(id).lean();
    if (removed) await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "collection_deleted", target: removed.slug });
  }
  revalidatePath("/", "layout");
  revalidatePath("/collections");
  redirect("/admin/collections");
}

// ---------- Inspiration gallery ----------

export async function saveGalleryAction(id: string, _previous: FormState, formData: FormData): Promise<FormState> {
  const admin = await requirePermission("content:manage");
  const parsed = gallerySchema.safeParse({
    title: str(formData, "title"),
    imageUrl: str(formData, "imageUrl"),
    room: str(formData, "room"),
    linkUrl: str(formData, "linkUrl"),
    sortOrder: str(formData, "sortOrder") || "0",
    isActive: bool(formData, "isActive"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  await connectToDatabase();
  if (validId(id)) {
    await GalleryItem.updateOne({ _id: id }, parsed.data);
  } else {
    await GalleryItem.create(parsed.data);
  }
  await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "gallery_saved", target: parsed.data.title });
  revalidatePath("/inspiration");
  revalidatePath("/", "layout");
  return { success: "Saved." };
}

export async function deleteGalleryAction(id: string): Promise<void> {
  const admin = await requirePermission("content:manage");
  if (validId(id)) {
    await connectToDatabase();
    const removed = await GalleryItem.findByIdAndDelete(id).lean();
    if (removed) await logActivity({ adminId: admin.id, adminEmail: admin.email, action: "gallery_deleted", target: removed.title });
  }
  revalidatePath("/inspiration");
  revalidatePath("/", "layout");
  redirect("/admin/gallery");
}
