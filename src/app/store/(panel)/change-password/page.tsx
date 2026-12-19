import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/session";
import PasswordForm from "@/app/admin/(auth)/change-password/PasswordForm";
export default async function StoreChangePasswordPage() { const user = await getCurrentAdmin(); if (!user || user.role !== "store_manager") redirect("/store/login"); return <section className="max-w-xl bg-white p-8"><h1 className="font-heading text-2xl font-bold">Set your password</h1><p className="mt-2 text-sm text-charcoal/60">Choose a new password to continue.</p><div className="mt-6"><PasswordForm mustChange={user.mustChangePassword} /></div></section>; }
