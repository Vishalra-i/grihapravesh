import { requirePermission } from "@/lib/auth/guards";
import { getSiteSettings } from "@/lib/queries/content";
import { saveSettingsAction } from "@/app/admin/actions/content";
import ActionForm from "@/components/admin/ActionForm";
import { Field, TextArea, TextInput } from "@/components/admin/fields";

export const metadata = { title: "Website content" };
export const dynamic = "force-dynamic";

function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="font-heading text-xl font-bold md:col-span-2 border-t border-charcoal/10 pt-6">{children}</h2>;
}

export default async function ContentPage() {
  await requirePermission("content:manage");
  const s = await getSiteSettings();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold">Website content</h1>
        <p className="mt-1 text-sm text-charcoal/60">Edit homepage text, page copy, contact details and search settings without changing code. Banners, collections and gallery photographs have their own pages.</p>
      </div>

      <ActionForm action={saveSettingsAction} submitLabel="Save website content">
        <Heading>Homepage</Heading>
        <Field label="Hero heading"><TextInput name="heroHeading" required defaultValue={s.heroHeading} /></Field>
        <Field label="Hero image address" hint="https:// link. Leave blank to keep the charcoal background."><TextInput name="heroImageUrl" defaultValue={s.heroImageUrl} /></Field>
        <Field label="Hero description" full><TextArea name="heroDescription" rows={2} defaultValue={s.heroDescription} /></Field>

        <Heading>Why Griha Pravesh (four value points)</Heading>
        {s.whyItems.slice(0, 4).map((item, index) => (
          <div key={index} className="contents">
            <Field label={`Value ${index + 1} title`}><TextInput name={`why${index + 1}Title`} defaultValue={item.title ?? ""} /></Field>
            <Field label={`Value ${index + 1} description`}><TextInput name={`why${index + 1}Text`} defaultValue={item.text ?? ""} /></Field>
          </div>
        ))}

        <Heading>About page and franchise</Heading>
        <Field label="About page title"><TextInput name="aboutTitle" required defaultValue={s.aboutTitle} /></Field>
        <Field label="Franchise page intro"><TextArea name="franchiseIntro" rows={2} defaultValue={s.franchiseIntro} /></Field>
        <Field label="About page text" full hint="Leave blank to show a 'coming soon' note. Leave a blank line between paragraphs.">
          <TextArea name="aboutBody" rows={8} defaultValue={s.aboutBody} />
        </Field>

        <Heading>Contact and footer</Heading>
        <Field label="Contact email"><TextInput name="contactEmail" type="email" required defaultValue={s.contactEmail} /></Field>
        <Field label="Contact phone"><TextInput name="contactPhone" defaultValue={s.contactPhone} /></Field>
        <Field label="WhatsApp number" hint="Digits with country code, no + or spaces"><TextInput name="whatsappNumber" required defaultValue={s.whatsappNumber} /></Field>
        <Field label="Website"><TextInput name="website" defaultValue={s.website} /></Field>
        <Field label="Instagram link"><TextInput name="instagramUrl" defaultValue={s.instagramUrl} placeholder="https://instagram.com/..." /></Field>
        <Field label="Facebook link"><TextInput name="facebookUrl" defaultValue={s.facebookUrl} placeholder="https://facebook.com/..." /></Field>
        <Field label="Footer text" full><TextInput name="footerText" defaultValue={s.footerText} /></Field>

        <Heading>Search engine settings</Heading>
        <Field label="SEO title" hint="Up to 70 characters"><TextInput name="seoTitle" maxLength={70} defaultValue={s.seoTitle} /></Field>
        <Field label="SEO description" hint="Up to 160 characters"><TextInput name="seoDescription" maxLength={160} defaultValue={s.seoDescription} /></Field>
      </ActionForm>
    </div>
  );
}
