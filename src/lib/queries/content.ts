import { connectToDatabase } from "@/lib/mongodb";
import { SiteSetting } from "@/models/SiteSetting";

// Atomic upsert: safe when several requests (layout metadata, page) ask for settings at the same time.
export async function getSiteSettings() {
  await connectToDatabase();
  try {
    return await SiteSetting.findOneAndUpdate(
      { key: "main" },
      { $setOnInsert: { key: "main" } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    ).lean();
  } catch (error) {
    // A concurrent insert can still lose the race and report a duplicate key. The document exists then, so read it.
    if ((error as { code?: number }).code === 11000) {
      const existing = await SiteSetting.findOne({ key: "main" }).lean();
      if (existing) return existing;
    }
    throw error;
  }
}
