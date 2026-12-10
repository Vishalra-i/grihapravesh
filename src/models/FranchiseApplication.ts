import mongoose, { Schema, InferSchemaType, Model } from "mongoose";
import { FRANCHISE_STATUSES, INVESTMENT_CAPACITY } from "@/lib/constants";

const adminNoteSchema = new Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    author: { type: String, trim: true, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const franchiseApplicationSchema = new Schema(
  {
    applicationId: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 120 },
    currentCity: { type: String, required: true, trim: true, maxlength: 80 },
    preferredLocation: { type: String, required: true, trim: true, maxlength: 120 },
    state: { type: String, required: true, trim: true, maxlength: 80 },
    investmentCapacity: { type: String, required: true, enum: INVESTMENT_CAPACITY },
    businessExperience: { type: String, default: "", maxlength: 1000 },
    ownsCommercialProperty: { type: Boolean, required: true },
    message: { type: String, default: "", maxlength: 1000 },
    consent: {
      given: { type: Boolean, required: true },
      givenAt: { type: Date, required: true },
    },
    status: { type: String, enum: FRANCHISE_STATUSES, default: "New", index: true },
    adminNotes: { type: [adminNoteSchema], default: [] },
    assignedTo: { type: String, default: "" },
    followUpDate: { type: Date, default: null },
  },
  { timestamps: true },
);

// Speeds up the duplicate check and the dashboard's newest-first listing.
franchiseApplicationSchema.index({ phone: 1, createdAt: -1 });
franchiseApplicationSchema.index({ createdAt: -1 });

export type FranchiseApplicationDoc = InferSchemaType<typeof franchiseApplicationSchema>;

export const FranchiseApplication: Model<FranchiseApplicationDoc> =
  (mongoose.models.FranchiseApplication as Model<FranchiseApplicationDoc>) ||
  mongoose.model<FranchiseApplicationDoc>("FranchiseApplication", franchiseApplicationSchema);
