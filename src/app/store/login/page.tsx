import Link from "next/link";
import LoginForm from "@/app/admin/(auth)/login/LoginForm";
export const metadata = { title: "Store sign in", robots: { index: false, follow: false } };
export default function StoreLoginPage() { return <main className="flex min-h-screen items-center justify-center bg-charcoal px-6 py-16"><section className="w-full max-w-md bg-ivory p-8"><p className="font-heading text-sm font-semibold tracking-widest text-gold">GRIHA PRAVESH</p><h1 className="mt-3 font-heading text-3xl font-bold">Store sign in</h1><p className="mt-2 text-sm text-charcoal/70">Use the email and password assigned by your administrator.</p><div className="mt-8"><LoginForm /></div><Link href="/admin/login" className="mt-5 inline-block text-sm underline">Admin sign in</Link></section></main>; }
