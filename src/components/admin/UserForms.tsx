"use client";

import { useActionState, useState } from "react";
import type { FormState } from "@/app/admin/actions/auth";
import { ROLE_LABELS, ROLES, type Role } from "@/lib/auth/permissions";

const field = "border border-charcoal/20 bg-white px-3 py-2 text-sm";

export function CreateUserForm({ action, outlets = [] }: { action: (previous: FormState, formData: FormData) => Promise<FormState>; outlets?: { id: string; name: string; isActive?: boolean }[] }) {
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
        Store (for store manager)
        <select name="outletId" defaultValue="" className={field}>
          <option value="">No store</option>
          {outlets.map((outlet) => <option key={outlet.id} value={outlet.id} disabled={outlet.isActive === false}>{outlet.name}{outlet.isActive === false ? " (inactive)" : ""}</option>)}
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
  outletId?: string;
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
  outlets?: { id: string; name: string; isActive?: boolean }[];
};

export function UserRowForm({ role, isActive, isSelf, outletId, action, outlets = [] }: RowProps) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [selectedRole, setSelectedRole] = useState<Role>(role);
  const [selectedOutlet, setSelectedOutlet] = useState(outletId ?? "");

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-3">
      {/* Disabled controls are not submitted, so your own role and status are sent as hidden fields. */}
      {isSelf && <input type="hidden" name="role" value={selectedRole} />}
      {isSelf && <input type="hidden" name="outletId" value={selectedOutlet} />}
      {isSelf && isActive && <input type="hidden" name="isActive" value="on" />}
      <select name="role" value={selectedRole} disabled={isSelf} className={field} onChange={(event) => {
        const nextRole = event.target.value as Role;
        setSelectedRole(nextRole);
        if (nextRole !== "store_manager") setSelectedOutlet("");
      }}>
        {ROLES.map((item) => <option key={item} value={item}>{ROLE_LABELS[item]}</option>)}
      </select>
      <select name="outletId" value={selectedOutlet} className={field} disabled={isSelf} aria-label="Assigned store" onChange={(event) => {
        const nextOutlet = event.target.value;
        setSelectedOutlet(nextOutlet);
        if (nextOutlet) setSelectedRole("store_manager");
      }}>
        <option value="">No store</option>
        {outlets.map((outlet) => <option key={outlet.id} value={outlet.id} disabled={outlet.isActive === false}>{outlet.name}{outlet.isActive === false ? " (inactive)" : ""}</option>)}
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
