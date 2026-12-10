import { requirePermission } from "@/lib/auth/guards";
import { connectToDatabase } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { deleteCategoryAction, saveCategoryAction } from "@/app/admin/actions/content";
import ActionForm from "@/components/admin/ActionForm";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import { Checkbox, Field, TextArea, TextInput } from "@/components/admin/fields";

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  await requirePermission("content:manage");
  await connectToDatabase();
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean();
  const counts = await Product.aggregate<{ _id: string; count: number }>([{ $group: { _id: "$categorySlug", count: { $sum: 1 } } }]);
  const countBySlug = new Map(counts.map((c) => [c._id, c.count]));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold">Categories</h1>
        <p className="mt-1 text-sm text-charcoal/60">Categories group products on the website. Categories in use cannot be deleted.</p>
      </div>

      <section className="bg-white p-6">
        <h2 className="mb-4 font-heading text-lg font-bold">Add a category</h2>
        <ActionForm action={saveCategoryAction.bind(null, "new")} submitLabel="Add category">
          <Field label="Name"><TextInput name="name" required /></Field>
          <Field label="Sort order" hint="Lower numbers appear first"><TextInput name="sortOrder" type="number" min={0} defaultValue={0} /></Field>
          <Field label="Description" full><TextArea name="description" rows={2} /></Field>
          <Checkbox name="isActive" label="Show on the website" defaultChecked />
        </ActionForm>
      </section>

      <section className="space-y-4">
        {categories.map((category) => {
          const inUse = countBySlug.get(category.slug) ?? 0;
          return (
            <div key={String(category._id)} className="bg-white p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <p className="font-heading text-lg font-bold">{category.name} <span className="text-xs font-normal text-charcoal/50">/{category.slug} · {inUse} products</span></p>
                <form action={deleteCategoryAction.bind(null, String(category._id))}>
                  <ConfirmSubmit message={`Delete the ${category.name} category?`}>Delete</ConfirmSubmit>
                </form>
              </div>
              <ActionForm action={saveCategoryAction.bind(null, String(category._id))} submitLabel="Save category">
                <Field label="Name"><TextInput name="name" required defaultValue={category.name} /></Field>
                <Field label="Sort order"><TextInput name="sortOrder" type="number" min={0} defaultValue={category.sortOrder} /></Field>
                <Field label="Description" full><TextArea name="description" rows={2} defaultValue={category.description} /></Field>
                <Checkbox name="isActive" label="Show on the website" defaultChecked={category.isActive} />
              </ActionForm>
            </div>
          );
        })}
        {categories.length === 0 && <p className="text-sm text-charcoal/60">No categories yet. Add Floor Tiles, Wall Tiles and the rest above.</p>}
      </section>
    </div>
  );
}
