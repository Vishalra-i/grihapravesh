"use client";

import type { MouseEvent, ReactNode } from "react";

export default function ConfirmSubmit({ message, children }: { message: string; children: ReactNode }) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (!window.confirm(message)) event.preventDefault();
  }

  return (
    <button type="submit" onClick={handleClick} className="border border-red-700 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-700 hover:text-white">
      {children}
    </button>
  );
}
