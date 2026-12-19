import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-charcoal px-6 py-16">
      <div className="w-full max-w-md bg-ivory p-8 md:p-10">
        <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">GRIHA PRAVESH</p>
        <h1 className="mt-3 font-heading text-3xl font-bold">Admin sign in</h1>
        <p className="mt-2 text-sm text-charcoal/70">Authorised staff only.</p>
        <div className="mt-8">
          <LoginForm />
        </div>
        <p className="mt-5 text-center text-sm text-charcoal/70">Manage a store? <Link href="/store/login" className="font-semibold underline">Store sign in</Link></p>
      </div>
    </main>
  );
}
