import { requirePermission } from "@/lib/auth/guards";
import { connectToDatabase } from "@/lib/mongodb";
import { GALLERY_ROOMS } from "@/models/GalleryItem";
import { GalleryItem } from "@/models/GalleryItem";
import { deleteGalleryAction, saveGalleryAction } from "@/app/admin/actions/content";
import ActionForm from "@/components/admin/ActionForm";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import { Checkbox, Field, SelectInput, TextInput } from "@/components/admin/fields";

export const metadata = { title: "Inspiration gallery" };

type Row = { title: string; imageUrl: string; room: string; linkUrl: string; sortOrder: number; isActive: boolean };

function GalleryFields({ row }: { row?: Row }) {
  return (
    <>
      <Field label="Title"><TextInput name="title" required maxLength={120} defaultValue={row?.title} placeholder="Marble living room" /></Field>
      <Field label="Room type">
        <SelectInput name="room" required defaultValue={row?.room ?? ""}>
          <option value="">Choose</option>
          {GALLERY_ROOMS.map((room) => (
            <option key={room}>{room}</option>
          ))}
        </SelectInput>
      </Field>
      <Field label="Image address" hint="https:// link" full><TextInput name="imageUrl" required defaultValue={row?.imageUrl} /></Field>
      <Field label="Explore link" hint="Optional. For example /products?category=marble"><TextInput name="linkUrl" defaultValue={row?.linkUrl} /></Field>
      <Field label="Sort order"><TextInput name="sortOrder" type="number" min={0} defaultValue={row?.sortOrder ?? 0} /></Field>
      <Checkbox name="isActive" label="Show on the website" defaultChecked={row?.isActive ?? true} />
    </>
  );
}

export default async function GalleryPage() {
  await requirePermission("content:manage");
  await connectToDatabase();
  const items = await GalleryItem.find().sort({ sortOrder: 1, createdAt: 1 }).lean();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold">Inspiration gallery</h1>
        <p className="mt-1 text-sm text-charcoal/60">Interior photographs shown on the homepage and the Inspiration page.</p>
      </div>

      <section className="bg-white p-6">
        <h2 className="mb-4 font-heading text-lg font-bold">Add a photograph</h2>
        <ActionForm action={saveGalleryAction.bind(null, "new")} submitLabel="Add photograph">
          <GalleryFields />
        </ActionForm>
      </section>

      {items.map((item) => (
        <section key={String(item._id)} className="bg-white p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-heading text-lg font-bold">{item.title} <span className="text-xs font-normal text-charcoal/50">{item.room}</span></p>
            <form action={deleteGalleryAction.bind(null, String(item._id))}>
              <ConfirmSubmit message={`Delete ${item.title}?`}>Delete</ConfirmSubmit>
            </form>
          </div>
          <ActionForm action={saveGalleryAction.bind(null, String(item._id))} submitLabel="Save photograph">
            <GalleryFields row={item} />
          </ActionForm>
        </section>
      ))}
    </div>
  );
}
