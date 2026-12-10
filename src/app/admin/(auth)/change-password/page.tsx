import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/session";
import PasswordForm from "./PasswordForm";

export const metadata: Metadata = {
  title: "Change Password",
  robots: { index: false, follow: false },
};

export default async function ChangePasswordPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  return (
    <main className="flex min-h-screen items-center justify-center bg-charcoal px-6 py-16">
      <div className="w-full max-w-md bg-ivory p-8 md:p-10">
        <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">GRIHA PRAVESH</p>
        <h1 className="mt-3 font-heading text-3xl font-bold">Change password</h1>
        <p className="mt-2 text-sm text-charcoal/70">Signed in as {admin.email}</p>
        <div className="mt-8">
          <PasswordForm mustChange={admin.mustChangePassword} />
        </div>
      </div>
    </main>
  );
}
