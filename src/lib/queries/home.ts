import { connectToDatabase } from "@/lib/mongodb";
import { Banner } from "@/models/Banner";
import { Collection } from "@/models/Collection";
import { GalleryItem } from "@/models/GalleryItem";

export async function getActiveBanners() {
  await connectToDatabase();
  return Banner.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }).lean();
}

export async function getHomeCollections() {
  await connectToDatabase();
  return Collection.find({ isActive: true, showOnHome: true }).sort({ sortOrder: 1, name: 1 }).limit(6).lean();
}

export async function getAllCollections() {
  await connectToDatabase();
  return Collection.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean();
}

export async function getGalleryItems(room?: string, limit = 60) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { isActive: true };
  if (room) filter.room = room;
  return GalleryItem.find(filter).sort({ sortOrder: 1, createdAt: 1 }).limit(limit).lean();
}
