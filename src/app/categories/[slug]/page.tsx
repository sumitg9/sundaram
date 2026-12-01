import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";
import {
  getCategoryBySlug,
  getPublishedCategories,
  getPublishedProducts,
} from "@/lib/data/public-queries";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Collection Not Found" };

  return {
    title: category.seo_title || `${category.name} Incense Collection`,
    description:
      category.seo_description ||
      category.description ||
      `Explore ${category.name} incense sticks manufactured by Sundaram.`,
    alternates: {
      canonical: `/categories/${category.slug}`,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, categories, { items: products }] = await Promise.all([
    getCategoryBySlug(slug),
    getPublishedCategories(),
    getPublishedProducts({ categorySlug: slug, pageSize: 48 }),
  ]);

  if (!category) {
    notFound();
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://sundaram-incense.example";

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Products",
        item: `${siteUrl}/products`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: category.name,
        item: `${siteUrl}/categories/${category.slug}`,
      },
    ],
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <section className="relative overflow-hidden bg-plum-deep text-ivory-light border-b border-gold/20">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-ivory/70"
            >
              <Link href="/" className="hover:text-gold-light">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <Link href="/products" className="hover:text-gold-light">
                Products
              </Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-gold-light">{category.name}</span>
            </nav>

            {category.tagline && (
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
                {category.tagline}
              </p>
            )}
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold">
              {category.name}
            </h1>
            <p className="text-sm sm:text-base text-ivory/85 max-w-xl leading-relaxed">
              {category.description}
            </p>

            {category.subcategories && category.subcategories.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {category.subcategories.map((sub) => (
                  <span
                    key={sub.id}
                    className="rounded-full border border-gold/35 bg-white/8 px-3.5 py-1 text-xs font-medium text-gold-light"
                  >
                    {sub.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-4/3 overflow-hidden rounded-2xl border border-gold/30 shadow-xl">
              <Image
                src={category.image_url || "/images/cat-meditative.jpg"}
                alt={category.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <CatalogExplorer
          products={products}
          categories={categories}
          initialCategorySlug={category.slug}
          lockCategory
        />
      </section>
    </PublicShell>
  );
}
