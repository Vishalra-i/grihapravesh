"use client";
import { useActionState, type ReactNode } from "react";
import type { FormState } from "@/app/admin/actions/auth";
export default function StoreActionForm({ action, children, submit }: { action: (prev: FormState, data: FormData) => Promise<FormState>; children: ReactNode; submit: string }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return <form action={formAction} className="grid gap-4 bg-white p-6 sm:grid-cols-2">{children}<button disabled={pending} className="bg-charcoal px-4 py-3 text-sm font-semibold text-ivory disabled:opacity-60 sm:col-span-2">{pending ? "Saving…" : submit}</button>{state?.error && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{state.error}</p>}{state?.success && <p role="status" className="text-sm text-emerald-700 sm:col-span-2">{state.success}</p>}</form>;
}
