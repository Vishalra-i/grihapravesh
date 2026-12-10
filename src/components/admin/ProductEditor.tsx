import ActionForm from "@/components/admin/ActionForm";
import { Checkbox, Field, SelectInput, TextArea, TextInput } from "@/components/admin/fields";
import { saveProductAction } from "@/app/admin/actions/content";

type Values = {
  name: string;
  slug: string;
  categorySlug: string;
  description: string;
  dimensions: string;
  finish: string;
  colour: string;
  material: string;
  productCode: string;
  application: string;
  seoTitle: string;
  seoDescription: string;
  imageUrls: string;
  featured: boolean;
  published: boolean;
};

const EMPTY: Values = { name: "", slug: "", categorySlug: "", description: "", dimensions: "", finish: "", colour: "", material: "", productCode: "", application: "", seoTitle: "", seoDescription: "", imageUrls: "", featured: false, published: false };

// Server component: renders the editable fields inside a client ActionForm.
export default function ProductEditor({ id, values, categories }: { id: string; values?: Partial<Values>; categories: { slug: string; name: string }[] }) {
  const v = { ...EMPTY, ...values };
  return (
    <ActionForm action={saveProductAction.bind(null, id)} submitLabel={id === "new" ? "Create product" : "Save product"}>
      <Field label="Product name">
        <TextInput name="name" required defaultValue={v.name} />
      </Field>
      <Field label="Web address (slug)" hint="Leave blank to create it from the name">
        <TextInput name="slug" defaultValue={v.slug} />
      </Field>
      <Field label="Category">
        <SelectInput name="categorySlug" required defaultValue={v.categorySlug}>
          <option value="">Choose a category</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </SelectInput>
      </Field>
      <Field label="Product code" hint="Unique. Letters, numbers and hyphens, e.g. GP-001"><TextInput name="productCode" defaultValue={v.productCode} /></Field>
      <Field label="Material"><TextInput name="material" defaultValue={v.material} placeholder="Porcelain, granite, marble" /></Field>
      <Field label="Application"><TextInput name="application" defaultValue={v.application} placeholder="Flooring, wall, outdoor" /></Field>
      <Field label="Finish"><TextInput name="finish" defaultValue={v.finish} placeholder="Matte, gloss, polished" /></Field>
      <Field label="Colour"><TextInput name="colour" defaultValue={v.colour} /></Field>
      <Field label="Dimensions"><TextInput name="dimensions" defaultValue={v.dimensions} placeholder="600 x 600 mm" /></Field>
      <Field label="Description" full>
        <TextArea name="description" rows={4} defaultValue={v.description} />
      </Field>
      <Field label="Search title (SEO)" hint="Up to 70 characters. Leave blank to use the product name"><TextInput name="seoTitle" maxLength={70} defaultValue={v.seoTitle} /></Field>
      <Field label="Search description (SEO)" hint="Up to 160 characters"><TextInput name="seoDescription" maxLength={160} defaultValue={v.seoDescription} /></Field>
      <Field label="Image addresses" hint="One https:// link per line, up to 10. Upload from this screen comes in a later update." full>
        <TextArea name="imageUrls" rows={3} defaultValue={v.imageUrls} placeholder="https://example.com/tile.jpg" />
      </Field>
      <div className="flex flex-wrap gap-6 md:col-span-2">
        <Checkbox name="featured" label="Featured" defaultChecked={v.featured} />
        <Checkbox name="published" label="Published on the website" defaultChecked={v.published} />
      </div>
    </ActionForm>
  );
}
