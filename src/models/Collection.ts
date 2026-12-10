import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const collectionSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 100 },
    description: { type: String, default: "", trim: true, maxlength: 300 },
    imageUrl: { type: String, default: "", trim: true, maxlength: 500 },
    linkUrl: { type: String, default: "", trim: true, maxlength: 500 },
    showOnHome: { type: Boolean, default: false, index: true },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export type CollectionDoc = InferSchemaType<typeof collectionSchema>;

export const Collection: Model<CollectionDoc> =
  (mongoose.models.Collection as Model<CollectionDoc>) || mongoose.model<CollectionDoc>("Collection", collectionSchema);
