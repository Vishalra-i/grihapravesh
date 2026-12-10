"use client";

import { useActionState, type ReactNode } from "react";

type State = { error?: string; success?: string } | undefined;

type Props = {
  action: (previous: State, formData: FormData) => Promise<State>;
  submitLabel: string;
  children: ReactNode;
  className?: string;
};

// Generic form wrapper: renders server-provided fields and shows action feedback.
export default function ActionForm({ action, submitLabel, children, className }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className={className ?? "grid gap-4 md:grid-cols-2"}>
      {children}
      <div className="md:col-span-2 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="bg-charcoal px-5 py-2.5 text-sm font-semibold text-ivory disabled:opacity-60">
          {pending ? "Saving..." : submitLabel}
        </button>
        {state?.error && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
        {state?.success && <p className="text-sm text-emerald-700" role="status">{state.success}</p>}
      </div>
    </form>
  );
}
