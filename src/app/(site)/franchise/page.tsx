import type { Metadata } from "next";
import FranchiseForm from "@/components/FranchiseForm";
import { getSiteSettings } from "@/lib/queries/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Franchise Waiting List",
  description: "Be among the first to explore upcoming Griha Pravesh franchise opportunities.",
};

export default async function FranchisePage() {
  const settings = await getSiteSettings();
  return (
    <main className="px-6 py-20 md:px-14">
      <div className="mx-auto max-w-3xl">
        <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">FRANCHISE</p>
        <h1 className="mt-3 font-heading text-4xl font-bold md:text-5xl">Your Opportunity. Your Griha Pravesh.</h1>
        <p className="mt-4 text-lg text-charcoal/80">
          {settings.franchiseIntro} Submitting this form does not guarantee approval or returns.
        </p>
        <div className="mt-10">
          <FranchiseForm />
        </div>
      </div>
    </main>
  );
}
