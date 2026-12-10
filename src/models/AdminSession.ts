import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const adminSessionSchema = new Schema(
  {
    // Only a SHA-256 hash of the cookie token is stored, never the token itself.
    tokenHash: { type: String, required: true, unique: true },
    admin: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true, index: true },
    expiresAt: { type: Date, required: true },
    userAgent: { type: String, default: "", maxlength: 200 },
  },
  { timestamps: true },
);

// MongoDB removes expired sessions automatically.
adminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type AdminSessionDoc = InferSchemaType<typeof adminSessionSchema>;

export const AdminSession: Model<AdminSessionDoc> =
  (mongoose.models.AdminSession as Model<AdminSessionDoc>) ||
  mongoose.model<AdminSessionDoc>("AdminSession", adminSessionSchema);
