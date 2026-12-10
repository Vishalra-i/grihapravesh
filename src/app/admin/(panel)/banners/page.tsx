import { requirePermission } from "@/lib/auth/guards";
import { connectToDatabase } from "@/lib/mongodb";
import { Banner } from "@/models/Banner";
import { deleteBannerAction, saveBannerAction } from "@/app/admin/actions/content";
import ActionForm from "@/components/admin/ActionForm";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import { Checkbox, Field, TextInput } from "@/components/admin/fields";

export const metadata = { title: "Promotional banners" };

export default async function BannersPage() {
  await requirePermission("content:manage");
  await connectToDatabase();
  const banners = await Banner.find().sort({ sortOrder: 1, createdAt: 1 }).lean();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold">Promotional banners</h1>
        <p className="mt-1 text-sm text-charcoal/60">Active banners appear as a strip at the top of the website, in sort order.</p>
      </div>

      <section className="bg-white p-6">
        <h2 className="mb-4 font-heading text-lg font-bold">Add a banner</h2>
        <ActionForm action={saveBannerAction.bind(null, "new")} submitLabel="Add banner">
          <Field label="Message" full><TextInput name="message" required maxLength={160} /></Field>
          <Field label="Button text"><TextInput name="linkLabel" maxLength={40} /></Field>
          <Field label="Button link" hint="A page on this site (/products) or an https:// address"><TextInput name="linkUrl" /></Field>
          <Field label="Sort order"><TextInput name="sortOrder" type="number" min={0} defaultValue={0} /></Field>
          <Checkbox name="isActive" label="Show on the website" defaultChecked />
        </ActionForm>
      </section>

      {banners.map((banner) => (
        <section key={String(banner._id)} className="bg-white p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-heading text-lg font-bold">{banner.message}</p>
            <form action={deleteBannerAction.bind(null, String(banner._id))}>
              <ConfirmSubmit message="Delete this banner?">Delete</ConfirmSubmit>
            </form>
          </div>
          <ActionForm action={saveBannerAction.bind(null, String(banner._id))} submitLabel="Save banner">
            <Field label="Message" full><TextInput name="message" required maxLength={160} defaultValue={banner.message} /></Field>
            <Field label="Button text"><TextInput name="linkLabel" maxLength={40} defaultValue={banner.linkLabel} /></Field>
            <Field label="Button link"><TextInput name="linkUrl" defaultValue={banner.linkUrl} /></Field>
            <Field label="Sort order"><TextInput name="sortOrder" type="number" min={0} defaultValue={banner.sortOrder} /></Field>
            <Checkbox name="isActive" label="Show on the website" defaultChecked={banner.isActive} />
          </ActionForm>
        </section>
      ))}
    </div>
  );
}
