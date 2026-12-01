import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";
import {
  getPublishedCategories,
  getPublishedProducts,
} from "@/lib/data/public-queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Product Catalogue — Premium Agarbatti & Incense Collections",
  description:
    "Browse Sundaram's complete incense stick catalogue across Meditative & Sacred, Floral Essence, Calming & Wellness, and Exotic Woody fragrance families for retail and wholesale.",
  alternates: {
    canonical: "/products",
  },
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; fragrance?: string }>;
}) {
  const params = await searchParams;
  const [categories, { items: products }] = await Promise.all([
    getPublishedCategories(),
    getPublishedProducts({ pageSize: 48 }),
  ]);

  return (
    <PublicShell>
      {/* Page Banner */}
      <section className="bg-plum-deep text-ivory-light border-b border-gold/20">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-ivory/70 mb-4"
          >
            <Link href="/" className="hover:text-gold-light">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-gold-light">Products</span>
          </nav>

          <h1 className="font-serif text-4xl sm:text-5xl font-semibold">
            Incense Product Catalogue
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-ivory/85 leading-relaxed">
            Explore our complete range of manufactured incense sticks across four
            fragrance families—designed for devotional retail, supermarkets,
            distributors, and bulk supply.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <CatalogExplorer
          products={products}
          categories={categories}
          initialCategorySlug={params.category ?? ""}
          initialFragranceSlug={params.fragrance ?? ""}
        />
      </section>
    </PublicShell>
  );
}
