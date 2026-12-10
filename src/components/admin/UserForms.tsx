"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/admin/actions/auth";
import { ROLE_LABELS, ROLES, type Role } from "@/lib/auth/permissions";

const field = "border border-charcoal/20 bg-white px-3 py-2 text-sm";

export function CreateUserForm({ action }: { action: (previous: FormState, formData: FormData) => Promise<FormState> }) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="grid gap-4 md:grid-cols-5 md:items-end">
      <label className="flex flex-col gap-1 text-xs font-semibold">
        Name
        <input name="name" required className={field} />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">
        Email
        <input name="email" type="email" required className={field} />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">
        Role
        <select name="role" defaultValue="sales_executive" className={field}>
          {ROLES.map((role) => (
            <option key={role} value={role}>{ROLE_LABELS[role]}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">
        Temporary password (12+ characters)
        <input name="temporaryPassword" type="password" required minLength={12} autoComplete="new-password" className={field} />
      </label>
      <button type="submit" disabled={pending} className="bg-charcoal px-4 py-2 text-sm font-semibold text-ivory disabled:opacity-60">
        {pending ? "Creating..." : "Create user"}
      </button>
      {state?.error && <p className="text-sm text-red-700 md:col-span-5" role="alert">{state.error}</p>}
      {state?.success && <p className="text-sm text-emerald-700 md:col-span-5" role="status">{state.success}</p>}
    </form>
  );
}

type RowProps = {
  userId: string;
  role: Role;
  isActive: boolean;
  isSelf: boolean;
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
};

export function UserRowForm({ role, isActive, isSelf, action }: RowProps) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-3">
      {/* Disabled controls are not submitted, so your own role and status are sent as hidden fields. */}
      {isSelf && <input type="hidden" name="role" value={role} />}
      {isSelf && isActive && <input type="hidden" name="isActive" value="on" />}
      <select name="role" defaultValue={role} disabled={isSelf} className={field}>
        {ROLES.map((item) => (
          <option key={item} value={item}>{ROLE_LABELS[item]}</option>
        ))}
      </select>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={isActive} disabled={isSelf} className="accent-gold" />
        Active
      </label>
      <input name="newPassword" type="password" placeholder="Reset password (optional)" minLength={12} autoComplete="new-password" className={`${field} w-56`} />
      <button type="submit" disabled={pending} className="border border-charcoal px-3 py-2 text-sm font-semibold hover:bg-charcoal hover:text-ivory disabled:opacity-60">
        {pending ? "Saving..." : "Save"}
      </button>
      {state?.error && <span className="w-full text-xs text-red-700" role="alert">{state.error}</span>}
      {state?.success && <span className="w-full text-xs text-emerald-700" role="status">{state.success}</span>}
    </form>
  );
}
