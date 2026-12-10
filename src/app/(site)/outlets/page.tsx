import type { Metadata } from "next";
import { getActiveOutlets } from "@/lib/queries/catalogue";
import { getSiteSettings } from "@/lib/queries/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Outlets",
  description: "Find a Griha Pravesh showroom near you in Chhattisgarh.",
};

export default async function OutletsPage() {
  const [outlets, settings] = await Promise.all([getActiveOutlets(), getSiteSettings()]);

  return (
    <main className="px-6 py-16 md:px-14">
      <div className="mx-auto max-w-6xl">
        <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">OUR OUTLETS</p>
        <h1 className="mt-3 font-heading text-4xl font-bold">Find Griha Pravesh Near You.</h1>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {outlets.map((outlet) => {
            const hasDetails = Boolean(outlet.address || outlet.phones.length);
            const whatsapp = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(`Hello Griha Pravesh, I would like to know more about your ${outlet.name} outlet.`)}`;
            return (
              <article key={String(outlet._id)} className="flex flex-col gap-3 border border-charcoal/10 bg-white p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold">{outlet.state}</p>
                <h2 className="font-heading text-xl font-bold">{outlet.name}</h2>
                <p className="text-sm text-charcoal/70">{outlet.city}, {outlet.state}</p>
                {hasDetails ? (
                  <>
                    {outlet.address && <p className="text-sm">{outlet.address}</p>}
                    {outlet.phones.length > 0 && <p className="text-sm">{outlet.phones.join(" · ")}</p>}
                    {outlet.hours && <p className="text-sm text-charcoal/70">{outlet.hours}</p>}
                  </>
                ) : (
                  <p className="text-sm italic text-charcoal/50">Full address and contact details coming soon.</p>
                )}
                <div className="mt-auto flex flex-col gap-2 pt-3 text-sm font-semibold">
                  {outlet.mapsUrl && <a href={outlet.mapsUrl} className="underline" target="_blank" rel="noopener noreferrer">Get directions</a>}
                  <a href={whatsapp} className="underline">WhatsApp enquiry</a>
                </div>
              </article>
            );
          })}
        </div>
        {outlets.length === 0 && <p className="mt-10 text-charcoal/60">Our outlet details are being updated.</p>}
      </div>
    </main>
  );
}
