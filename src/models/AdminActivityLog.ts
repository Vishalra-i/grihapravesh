import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const adminActivityLogSchema = new Schema(
  {
    adminId: { type: Schema.Types.ObjectId, ref: "AdminUser", default: null },
    adminEmail: { type: String, required: true, maxlength: 120 },
    action: { type: String, required: true, maxlength: 80 },
    target: { type: String, default: "", maxlength: 200 },
    details: { type: String, default: "", maxlength: 1000 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

adminActivityLogSchema.index({ createdAt: -1 });

export type AdminActivityLogDoc = InferSchemaType<typeof adminActivityLogSchema>;

export const AdminActivityLog: Model<AdminActivityLogDoc> =
  (mongoose.models.AdminActivityLog as Model<AdminActivityLogDoc>) ||
  mongoose.model<AdminActivityLogDoc>("AdminActivityLog", adminActivityLogSchema);
