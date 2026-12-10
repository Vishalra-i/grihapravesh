import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const bannerSchema = new Schema(
  {
    message: { type: String, required: true, trim: true, maxlength: 160 },
    linkLabel: { type: String, default: "", trim: true, maxlength: 40 },
    linkUrl: { type: String, default: "", trim: true, maxlength: 500 },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export type BannerDoc = InferSchemaType<typeof bannerSchema>;

export const Banner: Model<BannerDoc> =
  (mongoose.models.Banner as Model<BannerDoc>) || mongoose.model<BannerDoc>("Banner", bannerSchema);
