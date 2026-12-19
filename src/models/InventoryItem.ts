import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const inventoryItemSchema = new Schema({
  outlet: { type: Schema.Types.ObjectId, ref: "Outlet", required: true, index: true },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  sellingPrice: { type: Number, required: true, min: 0 },
  purchasePrice: { type: Number, required: true, min: 0 },
  openingStock: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  lastSoldAt: { type: Date, default: null },
}, { timestamps: true });
inventoryItemSchema.index({ outlet: 1, name: 1 }, { unique: true });
export type InventoryItemDoc = InferSchemaType<typeof inventoryItemSchema>;
export const InventoryItem: Model<InventoryItemDoc> = (mongoose.models.InventoryItem as Model<InventoryItemDoc>) || mongoose.model<InventoryItemDoc>("InventoryItem", inventoryItemSchema);
