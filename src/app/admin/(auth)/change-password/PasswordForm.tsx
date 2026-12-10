"use client";

import { useActionState } from "react";
import { changePasswordAction, type FormState } from "@/app/admin/actions/auth";

const field = "border border-charcoal/20 bg-white px-4 py-3 font-normal";

export default function PasswordForm({ mustChange }: { mustChange: boolean }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(changePasswordAction, undefined);

  return (
    <form action={formAction} className="space-y-5">
      {mustChange && (
        <p className="bg-gold/20 p-3 text-sm">You must set a new password before continuing.</p>
      )}
      <label className="flex flex-col gap-2 text-sm font-semibold">
        Current password
        <input name="currentPassword" type="password" required autoComplete="current-password" className={field} />
      </label>
      <label className="flex flex-col gap-2 text-sm font-semibold">
        New password (at least 12 characters)
        <input name="newPassword" type="password" required minLength={12} autoComplete="new-password" className={field} />
      </label>
      <label className="flex flex-col gap-2 text-sm font-semibold">
        Confirm new password
        <input name="confirmPassword" type="password" required minLength={12} autoComplete="new-password" className={field} />
      </label>
      {state?.error && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
      <button type="submit" disabled={pending} className="w-full bg-charcoal px-6 py-3 font-semibold text-ivory hover:bg-charcoal/85 disabled:opacity-60">
        {pending ? "Saving..." : "Update password"}
      </button>
    </form>
  );
}
