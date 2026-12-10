import { requirePermission } from "@/lib/auth/guards";
import { connectToDatabase } from "@/lib/mongodb";
import { Collection } from "@/models/Collection";
import { deleteCollectionAction, saveCollectionAction } from "@/app/admin/actions/content";
import ActionForm from "@/components/admin/ActionForm";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import { Checkbox, Field, TextArea, TextInput } from "@/components/admin/fields";

export const metadata = { title: "Featured collections" };

type Row = { name: string; description: string; imageUrl: string; linkUrl: string; showOnHome: boolean; sortOrder: number; isActive: boolean };

function CollectionFields({ row }: { row?: Row }) {
  return (
    <>
      <Field label="Collection name"><TextInput name="name" required defaultValue={row?.name} placeholder="Italian Marble Look" /></Field>
      <Field label="Sort order"><TextInput name="sortOrder" type="number" min={0} defaultValue={row?.sortOrder ?? 0} /></Field>
      <Field label="Description" full><TextArea name="description" rows={2} defaultValue={row?.description} /></Field>
      <Field label="Image address" hint="https:// link"><TextInput name="imageUrl" defaultValue={row?.imageUrl} /></Field>
      <Field label="Link" hint="A page on this site (/products?category=marble) or an https:// address"><TextInput name="linkUrl" defaultValue={row?.linkUrl} /></Field>
      <div className="flex flex-wrap gap-6 md:col-span-2">
        <Checkbox name="showOnHome" label="Show on the homepage" defaultChecked={row?.showOnHome} />
        <Checkbox name="isActive" label="Show on the website" defaultChecked={row?.isActive ?? true} />
      </div>
    </>
  );
}

export default async function CollectionsPage() {
  await requirePermission("content:manage");
  await connectToDatabase();
  const collections = await Collection.find().sort({ sortOrder: 1, name: 1 }).lean();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold">Featured collections</h1>
        <p className="mt-1 text-sm text-charcoal/60">Curated looks shown on the homepage and the Collections page.</p>
      </div>

      <section className="bg-white p-6">
        <h2 className="mb-4 font-heading text-lg font-bold">Add a collection</h2>
        <ActionForm action={saveCollectionAction.bind(null, "new")} submitLabel="Add collection">
          <CollectionFields />
        </ActionForm>
      </section>

      {collections.map((collection) => (
        <section key={String(collection._id)} className="bg-white p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-heading text-lg font-bold">{collection.name} <span className="text-xs font-normal text-charcoal/50">/{collection.slug}</span></p>
            <form action={deleteCollectionAction.bind(null, String(collection._id))}>
              <ConfirmSubmit message={`Delete ${collection.name}?`}>Delete</ConfirmSubmit>
            </form>
          </div>
          <ActionForm action={saveCollectionAction.bind(null, String(collection._id))} submitLabel="Save collection">
            <CollectionFields row={collection} />
          </ActionForm>
        </section>
      ))}
    </div>
  );
}
