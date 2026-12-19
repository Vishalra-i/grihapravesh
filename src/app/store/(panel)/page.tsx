import Link from "next/link";
import { requireStoreManager } from "@/lib/auth/guards";
import { connectToDatabase } from "@/lib/mongodb";
import { InventoryItem } from "@/models/InventoryItem";
import { StoreInvoice } from "@/models/StoreInvoice";
import { StorePurchase } from "@/models/StorePurchase";
import mongoose from "mongoose";
export const metadata = { title: "Store dashboard" };
const istStart = (date: Date, monthStart = false) => { const ist = new Date(date.getTime() + 330 * 60 * 1000); return new Date(Date.UTC(ist.getUTCFullYear(), monthStart ? ist.getUTCMonth() : ist.getUTCMonth(), monthStart ? 1 : ist.getUTCDate()) - 330 * 60 * 1000); };
export default async function StoreDashboard() {
  const user = await requireStoreManager(); await connectToDatabase();
  const outletId = new mongoose.Types.ObjectId(user.outletId);
  const now = new Date(), today = istStart(now), month = istStart(now, true), quarter = new Date(now); quarter.setMonth(quarter.getMonth()-3);
  const [daily, monthly, allTime, orderCount, stockCount, lowStock, stale, items, recent] = await Promise.all([
    StoreInvoice.aggregate([{ $match: { outlet: outletId, createdAt: { $gte: today } } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
    StoreInvoice.aggregate([{ $match: { outlet: outletId, createdAt: { $gte: month } } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
    StoreInvoice.aggregate([{ $match: { outlet: outletId } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
    StoreInvoice.countDocuments({ outlet: user.outletId, createdAt: { $gte: today } }),
    InventoryItem.countDocuments({ outlet: user.outletId }),
    InventoryItem.find({ outlet: user.outletId, stock: { $lte: 5 } }).sort({ stock: 1 }).limit(8).lean(),
    InventoryItem.find({ outlet: user.outletId, $or: [{ lastSoldAt: null }, { lastSoldAt: { $lt: quarter } }] }).sort({ lastSoldAt: 1 }).limit(8).lean(),
    InventoryItem.find({ outlet: user.outletId }).sort({ name: 1 }).select("name sellingPrice").lean(),
    StoreInvoice.find({ outlet: user.outletId }).sort({ createdAt: -1 }).limit(8).lean(),
  ]);
  return <div className="space-y-8"><header><h1 className="font-heading text-3xl font-bold">Store dashboard</h1><p className="mt-1 text-sm text-charcoal/60">Your store’s sales, orders and stock at a glance.</p></header><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{[["Today’s sales",daily[0]?.total??0],["Monthly sales",monthly[0]?.total??0],["All-time sales",allTime[0]?.total??0],["Orders today",orderCount],["Stock items",stockCount]].map(([label,val])=><div key={label} className="bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wider text-charcoal/60">{label}</p><p className="mt-2 font-heading text-3xl font-bold">{typeof val === "number" && String(label).includes("sales") ? `₹${val.toLocaleString("en-IN")}` : val}</p></div>)}</section><section className="grid gap-5 lg:grid-cols-2"><Panel title="Low stock (5 or fewer)">{lowStock.map(i=><p key={String(i._id)} className="flex justify-between border-b py-2 text-sm"><span>{i.name}</span><b>{i.stock} left</b></p>)}</Panel><Panel title="No sales in the last 3 months">{stale.map(i=><p key={String(i._id)} className="flex justify-between border-b py-2 text-sm"><span>{i.name}</span><span>{i.stock} in stock</span></p>)}</Panel><Panel title="Recent invoices">{recent.map(i=><p key={String(i._id)} className="flex justify-between border-b py-2 text-sm"><span>{i.invoiceNumber} · {i.customerName}</span><b>₹{i.total.toLocaleString("en-IN")}</b></p>)}</Panel><Panel title="Quick actions"><div className="flex flex-wrap gap-3"><Quick href="/store/stock">Manage stock</Quick><Quick href="/store/sales">Create invoice</Quick><Quick href="/store/purchases">Record purchase</Quick></div><p className="mt-4 text-xs text-charcoal/50">{items.length} items available for sale.</p></Panel></section></div>;
}
function Panel({title,children}:{title:string;children:React.ReactNode}) { return <section className="min-h-40 bg-white p-6"><h2 className="mb-3 font-heading text-lg font-bold">{title}</h2>{children}</section> }
function Quick({href,children}:{href:string;children:React.ReactNode}) { return <Link href={href} className="bg-charcoal px-4 py-2 text-sm font-semibold text-ivory">{children}</Link> }
