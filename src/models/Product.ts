import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    productCode: { type: String, trim: true, maxlength: 40, unique: true, sparse: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 140 },
    categorySlug: { type: String, required: true, index: true },
    description: { type: String, default: "", trim: true, maxlength: 2000 },
    dimensions: { type: String, default: "", trim: true, maxlength: 80 },
    finish: { type: String, default: "", trim: true, maxlength: 80 },
    colour: { type: String, default: "", trim: true, maxlength: 80 },
    material: { type: String, default: "", trim: true, maxlength: 80 },
    application: { type: String, default: "", trim: true, maxlength: 80 },
    seoTitle: { type: String, default: "", trim: true, maxlength: 70 },
    seoDescription: { type: String, default: "", trim: true, maxlength: 160 },
    images: { type: [{ url: { type: String, required: true }, alt: { type: String, default: "" } }], default: [] },
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

export type ProductDoc = InferSchemaType<typeof productSchema>;

export const Product: Model<ProductDoc> =
  (mongoose.models.Product as Model<ProductDoc>) || mongoose.model<ProductDoc>("Product", productSchema);
