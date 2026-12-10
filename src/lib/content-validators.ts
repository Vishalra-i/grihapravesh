import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);
const httpsUrl = z.string().trim().max(500).refine((value) => value === "" || /^https:\/\/\S+$/.test(value), {
  message: "Image and link addresses must start with https://",
});

// One URL per line in a textarea.
export function parseUrlLines(value: string): { urls: string[] } | { error: string } {
  const urls = value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (urls.length > 10) return { error: "Use at most 10 images per product." };
  for (const url of urls) {
    if (!/^https:\/\/\S+$/.test(url)) return { error: "Each image address must start with https://" };
    if (url.length > 500) return { error: "An image address is too long." };
  }
  return { urls };
}

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Enter a category name").max(80),
  description: text(400),
  sortOrder: z.coerce.number().int().min(0).max(999),
  isActive: z.boolean(),
});

export const productCodeSchema = z
  .string()
  .trim()
  .max(40)
  .refine((value) => value === "" || /^[A-Za-z0-9-]+$/.test(value), { message: "Product code can use letters, numbers and hyphens only" });

export const productSchema = z.object({
  name: z.string().trim().min(2, "Enter a product name").max(120),
  slug: z.string().trim().max(140),
  categorySlug: z.string().trim().min(1, "Choose a category").max(120),
  description: text(2000),
  dimensions: text(80),
  finish: text(80),
  colour: text(80),
  material: text(80),
  productCode: productCodeSchema,
  application: text(80),
  seoTitle: text(70),
  seoDescription: text(160),
  featured: z.boolean(),
  published: z.boolean(),
});

export const outletSchema = z.object({
  name: z.string().trim().min(2, "Enter an outlet name").max(80),
  city: z.string().trim().min(2, "Enter the town or city").max(80),
  state: z.string().trim().min(2, "Enter the state").max(80),
  address: text(400),
  phones: text(200),
  hours: text(200),
  mapsUrl: httpsUrl,
  isActive: z.boolean(),
});

export const settingsSchema = z.object({
  heroHeading: z.string().trim().min(2, "Enter a heading").max(120),
  heroDescription: text(400),
  heroImageUrl: httpsUrl,
  contactEmail: z.string().trim().email("Enter a valid email").max(120),
  contactPhone: text(30),
  whatsappNumber: z.string().trim().regex(/^\d{10,15}$/, "Use digits only, including country code (e.g. 916261706968)"),
  website: text(120),
  instagramUrl: httpsUrl,
  facebookUrl: httpsUrl,
  footerText: text(300),
  seoTitle: z.string().trim().max(70),
  seoDescription: z.string().trim().max(160),
  aboutTitle: z.string().trim().min(2, "Enter the About page title").max(120),
  aboutBody: text(4000),
  franchiseIntro: text(400),
  whyItems: z
    .array(z.object({ title: text(80), text: text(300) }))
    .length(4, "Four value items are required")
    .refine((items) => items.every((item) => item.title === "" || item.text !== ""), { message: "Each value item with a title needs a description" }),
});

export function splitPhones(value: string): string[] {
  return value
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 5);
}

const linkValue = z.string().trim().max(500).refine((value) => value === "" || value.startsWith("/") || /^https:\/\/\S+$/.test(value), {
  message: "Links must be a page on this site (starting with /) or an https:// address",
});

export const bannerSchema = z.object({
  message: z.string().trim().min(2, "Enter the banner message").max(160),
  linkLabel: text(40),
  linkUrl: linkValue,
  sortOrder: z.coerce.number().int().min(0).max(999),
  isActive: z.boolean(),
});

export const collectionSchema = z.object({
  name: z.string().trim().min(2, "Enter a collection name").max(80),
  description: text(300),
  imageUrl: httpsUrl,
  linkUrl: linkValue,
  showOnHome: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(999),
  isActive: z.boolean(),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2, "Enter a title").max(120),
  imageUrl: z.string().trim().max(500).refine((value) => /^https:\/\/\S+$/.test(value), { message: "Image address must start with https://" }),
  room: z.enum(["Living room", "Bedroom", "Bathroom", "Kitchen", "Outdoor", "Commercial", "Marble and granite"], { error: "Choose a room type" }),
  linkUrl: linkValue,
  sortOrder: z.coerce.number().int().min(0).max(999),
  isActive: z.boolean(),
});
