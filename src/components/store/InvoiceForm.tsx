"use client";
import { useActionState, useState } from "react";
import { createInvoice } from "@/app/store/actions";
import type { FormState } from "@/app/admin/actions/auth";

type StockChoice = { id: string; name: string; price: number; stock: number };
type Line = { itemId: string; quantity: number };
const field = "border border-charcoal/20 bg-white px-3 py-2 text-sm";
export default function InvoiceForm({ items }: { items: StockChoice[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createInvoice, undefined);
  const [lines, setLines] = useState<Line[]>([{ itemId: "", quantity: 1 }]);
  return <form action={action} className="grid gap-4 bg-white p-6 sm:grid-cols-2">
    <input type="hidden" name="lines" value={JSON.stringify(lines)} />
    {lines.map((line,index)=><div key={index} className="grid gap-3 sm:col-span-2 sm:grid-cols-[1fr_140px_auto]">
      <label className="flex flex-col gap-1 text-sm font-semibold">Item<select required value={line.itemId} className={field} onChange={event=>setLines(current=>current.map((item,i)=>i===index?{...item,itemId:event.target.value}:item))}><option value="" disabled>Choose an item</option>{items.map(item=><option key={item.id} value={item.id}>{item.name} · ₹{item.price} · stock {item.stock}</option>)}</select></label>
      <label className="flex flex-col gap-1 text-sm font-semibold">Quantity<input required type="number" min="1" step="1" value={line.quantity} className={field} onChange={event=>setLines(current=>current.map((item,i)=>i===index?{...item,quantity:Number(event.target.value)}:item))} /></label>
      {lines.length>1&&<button type="button" className="self-end px-3 py-2 text-sm text-red-700" onClick={()=>setLines(current=>current.filter((_,i)=>i!==index))}>Remove</button>}
    </div>)}
    <button type="button" className="justify-self-start border border-charcoal px-3 py-2 text-sm font-semibold" onClick={()=>setLines(current=>[...current,{itemId:"",quantity:1}])}>Add another item</button>
    <label className="flex flex-col gap-1 text-sm font-semibold">Customer name<input name="customerName" maxLength={120} placeholder="Walk-in customer" className={field} /></label>
    <label className="flex items-center gap-2 text-sm font-semibold"><input name="updateStock" type="checkbox" defaultChecked />Automatically update stock</label>
    <button disabled={pending} className="bg-charcoal px-4 py-3 text-sm font-semibold text-ivory disabled:opacity-60 sm:col-span-2">{pending?"Saving…":"Create invoice"}</button>
    {state?.error&&<p role="alert" className="text-sm text-red-700 sm:col-span-2">{state.error}</p>}{state?.success&&<p role="status" className="text-sm text-emerald-700 sm:col-span-2">{state.success}</p>}
  </form>;
}
