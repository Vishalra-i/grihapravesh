import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedProduct } from "@/lib/queries/catalogue";
import { getSiteSettings } from "@/lib/queries/content";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProduct(slug);
  if (!product) return { title: "Product not found" };
  const description = product.seoDescription || product.description.slice(0, 155) || `${product.name} from Griha Pravesh.`;
  return {
    title: product.seoTitle || product.name,
    description,
    alternates: { canonical: `/products/${encodeURIComponent(product.slug)}` },
    openGraph: {
      type: "website",
      title: product.seoTitle || product.name,
      description,
      images: product.images[0] ? [{ url: product.images[0].url, alt: product.images[0].alt || product.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: product.seoTitle || product.name,
      description,
      images: product.images[0] ? [product.images[0].url] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getPublishedProduct(slug), getSiteSettings()]);
  if (!product) notFound();

  const whatsapp = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(`Hello Griha Pravesh, I am interested in ${product.name}. Please share more information.`)}`;
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || `${product.name} from Griha Pravesh.`,
    image: product.images.map((image) => image.url),
    sku: product.productCode || undefined,
    category: product.categorySlug.replace(/-/g, " "),
    material: product.material || undefined,
    brand: { "@type": "Brand", name: "Griha Pravesh" },
  };
  const specs: [string, string][] = [
    ["Product code", product.productCode ?? ""],
    ["Application", product.application],
    ["Material", product.material],
    ["Finish", product.finish],
    ["Colour", product.colour],
    ["Dimensions", product.dimensions],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <main className="px-6 py-16 md:px-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema).replace(/</g, "\\u003c") }} />
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
        <div className="space-y-4">
          <div className="aspect-[4/3] bg-charcoal/5">
            {product.images[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.images[0].url} alt={product.images[0].alt || product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-charcoal/40">Image coming soon</div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.slice(1, 5).map((image) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={image.url} src={image.url} alt={image.alt || product.name} className="aspect-square w-full object-cover" loading="lazy" />
              ))}
            </div>
          )}
        </div>

        <div>
          <Link href={`/products?category=${product.categorySlug}`} className="text-sm underline">← Back to {product.categorySlug.replace(/-/g, " ")}</Link>
          <h1 className="mt-4 font-heading text-4xl font-bold">{product.name}</h1>
          {product.description && <p className="mt-5 whitespace-pre-line leading-relaxed text-charcoal/80">{product.description}</p>}

          {specs.length > 0 && (
            <dl className="mt-8 divide-y divide-charcoal/10 border-y border-charcoal/10">
              {specs.map(([label, value]) => (
                <div key={label} className="flex justify-between py-3 text-sm">
                  <dt className="text-charcoal/60">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-10 flex flex-wrap gap-4">
            <a href={whatsapp} className="bg-gold px-6 py-3 font-semibold text-charcoal hover:bg-gold/90">Enquire on WhatsApp</a>
            <Link href="/outlets" className="border border-charcoal px-6 py-3 font-semibold hover:bg-charcoal hover:text-ivory">Find a showroom</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
