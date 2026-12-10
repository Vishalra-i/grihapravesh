import mongoose, { Schema, InferSchemaType, Model } from "mongoose";
import { ENQUIRY_STATUSES, PRODUCT_CATEGORIES } from "@/lib/constants";

const adminNoteSchema = new Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    author: { type: String, trim: true, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const customerEnquirySchema = new Schema(
  {
    enquiryId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, index: true },
    email: { type: String, default: "", lowercase: true, trim: true, maxlength: 120 },
    city: { type: String, default: "", trim: true, maxlength: 80 },
    category: { type: String, enum: PRODUCT_CATEGORIES },
    message: { type: String, default: "", maxlength: 1000 },
    consent: {
      given: { type: Boolean, required: true },
      givenAt: { type: Date, required: true },
    },
    status: { type: String, enum: ENQUIRY_STATUSES, default: "New", index: true },
    adminNotes: { type: [adminNoteSchema], default: [] },
    assignedTo: { type: String, default: "" },
    followUpDate: { type: Date, default: null },
  },
  { timestamps: true },
);

customerEnquirySchema.index({ createdAt: -1 });

export type CustomerEnquiryDoc = InferSchemaType<typeof customerEnquirySchema>;

export const CustomerEnquiry: Model<CustomerEnquiryDoc> =
  (mongoose.models.CustomerEnquiry as Model<CustomerEnquiryDoc>) ||
  mongoose.model<CustomerEnquiryDoc>("CustomerEnquiry", customerEnquirySchema);
