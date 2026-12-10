import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

export const GALLERY_ROOMS = ["Living room", "Bedroom", "Bathroom", "Kitchen", "Outdoor", "Commercial", "Marble and granite"] as const;

const galleryItemSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    imageUrl: { type: String, required: true, trim: true, maxlength: 500 },
    room: { type: String, enum: GALLERY_ROOMS, required: true },
    linkUrl: { type: String, default: "", trim: true, maxlength: 500 },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export type GalleryItemDoc = InferSchemaType<typeof galleryItemSchema>;

export const GalleryItem: Model<GalleryItemDoc> =
  (mongoose.models.GalleryItem as Model<GalleryItemDoc>) || mongoose.model<GalleryItemDoc>("GalleryItem", galleryItemSchema);
