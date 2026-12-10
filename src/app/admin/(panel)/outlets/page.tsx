import { requirePermission } from "@/lib/auth/guards";
import { connectToDatabase } from "@/lib/mongodb";
import { Outlet } from "@/models/Outlet";
import { saveOutletAction } from "@/app/admin/actions/content";
import ActionForm from "@/components/admin/ActionForm";
import { Checkbox, Field, TextArea, TextInput } from "@/components/admin/fields";

export const metadata = { title: "Outlets" };

export default async function OutletsPage() {
  await requirePermission("outlets:manage");
  await connectToDatabase();
  const outlets = await Outlet.find().sort({ name: 1 }).lean();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold">Outlets</h1>
        <p className="mt-1 text-sm text-charcoal/60">Until an address and phone are entered, the website shows only the town and state.</p>
      </div>

      {outlets.map((outlet) => (
        <section key={String(outlet._id)} className="bg-white p-6">
          <h2 className="mb-4 font-heading text-lg font-bold">{outlet.name} <span className="text-xs font-normal text-charcoal/50">/outlets/{outlet.slug}</span></h2>
          <ActionForm action={saveOutletAction.bind(null, String(outlet._id))} submitLabel="Save outlet">
            <OutletFields outlet={outlet} />
          </ActionForm>
        </section>
      ))}

      <section className="bg-white p-6">
        <h2 className="mb-4 font-heading text-lg font-bold">Add an outlet</h2>
        <ActionForm action={saveOutletAction.bind(null, "new")} submitLabel="Add outlet">
          <OutletFields />
        </ActionForm>
      </section>
    </div>
  );
}

function OutletFields({ outlet }: { outlet?: { name: string; city: string; state: string; address: string; phones: string[]; hours: string; mapsUrl: string; isActive: boolean } }) {
  return (
    <>
      <Field label="Outlet name"><TextInput name="name" required defaultValue={outlet?.name} /></Field>
      <Field label="Town or city"><TextInput name="city" required defaultValue={outlet?.city} /></Field>
      <Field label="State"><TextInput name="state" required defaultValue={outlet?.state ?? "Chhattisgarh"} /></Field>
      <Field label="Opening hours"><TextInput name="hours" defaultValue={outlet?.hours} placeholder="10:00 AM – 9:00 PM" /></Field>
      <Field label="Full address" full><TextArea name="address" rows={2} defaultValue={outlet?.address} /></Field>
      <Field label="Phone numbers" hint="Separate with commas"><TextInput name="phones" defaultValue={outlet?.phones?.join(", ")} /></Field>
      <Field label="Google Maps link" hint="Must start with https://"><TextInput name="mapsUrl" defaultValue={outlet?.mapsUrl} /></Field>
      <Checkbox name="isActive" label="Show on the website" defaultChecked={outlet?.isActive ?? true} />
    </>
  );
}
