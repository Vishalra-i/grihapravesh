import type { Metadata } from "next";
import Link from "next/link";
import { getPublicCategories, getPublishedProducts } from "@/lib/queries/catalogue";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Products",
  description: "Tiles, granite, marble and architectural surfaces from Griha Pravesh.",
};

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const [categories, products] = await Promise.all([getPublicCategories(), getPublishedProducts(category)]);
  const active = categories.find((c) => c.slug === category);

  return (
    <main className="px-6 py-16 md:px-14">
      <div className="mx-auto max-w-6xl">
        <p className="font-heading text-sm font-semibold tracking-[0.2em] text-gold">PRODUCTS</p>
        <h1 className="mt-3 font-heading text-4xl font-bold">{active ? active.name : "Our surfaces"}</h1>
        {active?.description && <p className="mt-3 max-w-2xl text-charcoal/70">{active.description}</p>}

        <nav className="mt-8 flex flex-wrap gap-3 text-sm" aria-label="Categories">
          <Link href="/products" className={`border px-4 py-2 ${!category ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/30"}`}>All</Link>
          {categories.map((c) => (
            <Link key={c.slug} href={`/products?category=${c.slug}`} className={`border px-4 py-2 ${category === c.slug ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/30"}`}>
              {c.name}
            </Link>
          ))}
        </nav>

        {products.length === 0 ? (
          <p className="mt-12 text-charcoal/60">Products for this category are being added. Please check back soon or contact us on WhatsApp.</p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <Link key={String(product._id)} href={`/products/${product.slug}`} className="group bg-white">
                <div className="aspect-[4/3] bg-charcoal/5">
                  {product.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={product.images[0].url} alt={product.images[0].alt || product.name} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-charcoal/40">Image coming soon</div>
                  )}
                </div>
                <div className="p-5">
                  <h2 className="font-heading text-lg font-bold group-hover:text-gold">{product.name}</h2>
                  <p className="mt-1 text-sm text-charcoal/60">{[product.finish, product.colour].filter(Boolean).join(" · ") || product.material}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
