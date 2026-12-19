"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import mongoose from "mongoose";
import { requireStoreManager } from "@/lib/auth/guards";
import { connectToDatabase } from "@/lib/mongodb";
import { InventoryItem } from "@/models/InventoryItem";
import { StoreInvoice } from "@/models/StoreInvoice";
import { StorePurchase } from "@/models/StorePurchase";
import type { FormState } from "@/app/admin/actions/auth";

const itemSchema = z.object({ category: z.string().trim().min(2).max(80), name: z.string().trim().min(2).max(120), sellingPrice: z.coerce.number().nonnegative(), purchasePrice: z.coerce.number().nonnegative(), openingStock: z.coerce.number().int().nonnegative() });
export async function createInventoryItem(_prev: FormState, data: FormData): Promise<FormState> {
  const user = await requireStoreManager();
  const parsed = itemSchema.safeParse(Object.fromEntries(data));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check item details." };
  await connectToDatabase();
  try { await InventoryItem.create({ ...parsed.data, stock: parsed.data.openingStock, outlet: user.outletId }); }
  catch { return { error: "Could not create item. Check for a duplicate item name." }; }
  revalidatePath("/store"); revalidatePath("/store/stock");
  return { success: "Stock item created." };
}

const invoiceSchema = z.object({ lines: z.array(z.object({ itemId: z.string().regex(/^[a-f\d]{24}$/i), quantity: z.number().int().positive().max(100000) })).min(1).max(50), customerName: z.string().trim().max(120), updateStock: z.boolean() });
export async function createInvoice(_prev: FormState, data: FormData): Promise<FormState> {
  const user = await requireStoreManager();
  let invoiceLines: unknown;
  try { invoiceLines = JSON.parse(String(data.get("lines") ?? "[]")); } catch { return { error: "Check invoice items." }; }
  const parsed = invoiceSchema.safeParse({ lines: invoiceLines, customerName: data.get("customerName") ?? "", updateStock: data.get("updateStock") === "on" });
  if (!parsed.success) return { error: "Choose an item and enter a valid quantity." };
  await connectToDatabase();
  const mongoSession = await mongoose.startSession();
  try {
    await mongoSession.withTransaction(async () => {
      const ids = [...new Set(parsed.data.lines.map((line) => line.itemId))];
      const items = await InventoryItem.find({ _id: { $in: ids }, outlet: user.outletId }).session(mongoSession);
      if (items.length !== ids.length) throw new Error("ITEM_NOT_FOUND");
      const itemMap = new Map(items.map((item) => [String(item._id), item]));
      const quantityByItem = new Map<string, number>();
      for (const line of parsed.data.lines) quantityByItem.set(line.itemId, (quantityByItem.get(line.itemId) ?? 0) + line.quantity);
      if (parsed.data.updateStock && [...quantityByItem].some(([id, quantity]) => (itemMap.get(id)?.stock ?? 0) < quantity)) throw new Error("INSUFFICIENT_STOCK");
      const invoiceNumber = `INV-${new Date().toISOString().slice(0,10).replaceAll("-","")}-${new mongoose.Types.ObjectId().toString().slice(-6).toUpperCase()}`;
      const lines = parsed.data.lines.map((line) => { const item = itemMap.get(line.itemId)!; return { item: item._id, name: item.name, quantity: line.quantity, unitPrice: item.sellingPrice, lineTotal: item.sellingPrice * line.quantity }; });
      await StoreInvoice.create([{ outlet: user.outletId, invoiceNumber, customerName: parsed.data.customerName || "Walk-in customer", lines, total: lines.reduce((sum, line) => sum + line.lineTotal, 0), stockUpdated: parsed.data.updateStock, createdBy: user.id }], { session: mongoSession });
      if (parsed.data.updateStock) { for (const [id, quantity] of quantityByItem) { const item = itemMap.get(id)!; item.stock -= quantity; item.lastSoldAt = new Date(); await item.save({ session: mongoSession }); } }
    });
  } catch (error) { if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") return { error: "There is not enough stock for this sale." }; if (error instanceof Error && error.message === "ITEM_NOT_FOUND") return { error: "One or more selected items are no longer available in this store." }; return { error: "Invoice could not be saved. Confirm MongoDB transactions are available and retry." }; }
  finally { await mongoSession.endSession(); }
  revalidatePath("/store"); revalidatePath("/store/sales"); revalidatePath("/store/stock");
  return { success: "Invoice created." };
}

const purchaseSchema = z.object({ itemId: z.string().regex(/^[a-f\d]{24}$/i), quantity: z.coerce.number().int().positive().max(100000), unitCost: z.coerce.number().nonnegative(), supplier: z.string().trim().max(120) });
export async function createPurchase(_prev: FormState, data: FormData): Promise<FormState> {
  const user = await requireStoreManager();
  const parsed = purchaseSchema.safeParse(Object.fromEntries(data));
  if (!parsed.success) return { error: "Choose an item and enter valid purchase details." };
  await connectToDatabase();
  const mongoSession = await mongoose.startSession();
  try {
    await mongoSession.withTransaction(async () => {
      const item = await InventoryItem.findOne({ _id: parsed.data.itemId, outlet: user.outletId }).session(mongoSession);
      if (!item) throw new Error("ITEM_NOT_FOUND");
      await StorePurchase.create([{ outlet: user.outletId, item: item._id, itemName: item.name, quantity: parsed.data.quantity, unitCost: parsed.data.unitCost, total: parsed.data.quantity * parsed.data.unitCost, supplier: parsed.data.supplier, createdBy: user.id }], { session: mongoSession });
      item.stock += parsed.data.quantity; item.purchasePrice = parsed.data.unitCost; await item.save({ session: mongoSession });
    });
  } catch { return { error: "Purchase could not be saved. Confirm MongoDB transactions are available and retry." }; }
  finally { await mongoSession.endSession(); }
  revalidatePath("/store"); revalidatePath("/store/purchases"); revalidatePath("/store/stock");
  return { success: "Purchase recorded and stock updated." };
}
