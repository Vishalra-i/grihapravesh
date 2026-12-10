import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const outletSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 100 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    state: { type: String, required: true, trim: true, maxlength: 80 },
    // Left empty until the real details are supplied. The public page shows town and state only.
    address: { type: String, default: "", trim: true, maxlength: 400 },
    phones: { type: [String], default: [] },
    hours: { type: String, default: "", trim: true, maxlength: 200 },
    mapsUrl: { type: String, default: "", trim: true, maxlength: 500 },
    photos: { type: [{ url: { type: String, required: true }, alt: { type: String, default: "" } }], default: [] },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export type OutletDoc = InferSchemaType<typeof outletSchema>;

export const Outlet: Model<OutletDoc> =
  (mongoose.models.Outlet as Model<OutletDoc>) || mongoose.model<OutletDoc>("Outlet", outletSchema);
