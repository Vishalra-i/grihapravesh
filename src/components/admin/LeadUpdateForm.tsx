"use client";

import { useActionState } from "react";
import type { LeadFormState } from "@/app/admin/actions/leads";

type Props = {
  statuses: readonly string[];
  currentStatus: string;
  assignees: string[];
  currentAssignee: string;
  currentFollowUp: string;
  action: (previous: LeadFormState, formData: FormData) => Promise<LeadFormState>;
  canUpdate: boolean;
};

const field = "w-full border border-charcoal/20 bg-white px-3 py-2 text-sm";

export default function LeadUpdateForm({ statuses, currentStatus, assignees, currentAssignee, currentFollowUp, action, canUpdate }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);

  if (!canUpdate) {
    return <p className="text-sm text-charcoal/60">You can view this record but not change it.</p>;
  }

  const assigneeOptions = Array.from(new Set([...assignees, currentAssignee].filter(Boolean)));

  return (
    <form action={formAction} className="grid gap-4 md:grid-cols-2">
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Status
        <select name="status" defaultValue={currentStatus} className={field}>
          {statuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Assigned to
        <select name="assignedTo" defaultValue={currentAssignee} className={field}>
          <option value="">Unassigned</option>
          {assigneeOptions.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Follow-up date
        <input type="date" name="followUpDate" defaultValue={currentFollowUp} className={field} />
      </label>

      <label className="flex flex-col gap-1 text-sm font-semibold md:col-span-2">
        Add private note
        <textarea name="note" rows={3} maxLength={2000} className={field} placeholder="Visible to admins only" />
      </label>

      <div className="md:col-span-2 flex items-center gap-4">
        <button type="submit" disabled={pending} className="bg-charcoal px-5 py-2.5 text-sm font-semibold text-ivory disabled:opacity-60">
          {pending ? "Saving..." : "Save changes"}
        </button>
        {state?.error && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
        {state?.success && <p className="text-sm text-emerald-700" role="status">{state.success}</p>}
      </div>
    </form>
  );
}
