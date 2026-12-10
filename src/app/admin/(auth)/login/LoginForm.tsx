"use client";

import { useActionState } from "react";
import { loginAction, type FormState } from "@/app/admin/actions/auth";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(loginAction, undefined);

  return (
    <form action={formAction} className="space-y-5">
      <label className="flex flex-col gap-2 text-sm font-semibold">
        Email
        <input name="email" type="email" required autoComplete="username" className="border border-charcoal/20 bg-white px-4 py-3 font-normal" />
      </label>
      <label className="flex flex-col gap-2 text-sm font-semibold">
        Password
        <input name="password" type="password" required autoComplete="current-password" className="border border-charcoal/20 bg-white px-4 py-3 font-normal" />
      </label>
      {state?.error && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
      <button type="submit" disabled={pending} className="w-full bg-charcoal px-6 py-3 font-semibold text-ivory hover:bg-charcoal/85 disabled:opacity-60">
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
