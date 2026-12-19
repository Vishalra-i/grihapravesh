import mongoose, { Schema, InferSchemaType, Model } from "mongoose";
const lineSchema = new Schema({ item: { type: Schema.Types.ObjectId, ref: "InventoryItem", required: true }, name: { type: String, required: true }, quantity: { type: Number, required: true }, unitPrice: { type: Number, required: true }, lineTotal: { type: Number, required: true } }, { _id: false });
const storeInvoiceSchema = new Schema({ outlet: { type: Schema.Types.ObjectId, ref: "Outlet", required: true, index: true }, invoiceNumber: { type: String, required: true }, customerName: { type: String, default: "Walk-in customer", maxlength: 120 }, lines: { type: [lineSchema], required: true }, total: { type: Number, required: true }, stockUpdated: { type: Boolean, default: true }, createdBy: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true } }, { timestamps: true });
storeInvoiceSchema.index({ outlet: 1, invoiceNumber: 1 }, { unique: true });
export type StoreInvoiceDoc = InferSchemaType<typeof storeInvoiceSchema>;
export const StoreInvoice: Model<StoreInvoiceDoc> = (mongoose.models.StoreInvoice as Model<StoreInvoiceDoc>) || mongoose.model<StoreInvoiceDoc>("StoreInvoice", storeInvoiceSchema);
