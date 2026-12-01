import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { ProductDetailView } from "@/components/catalog/ProductDetailView";
import { ProductCard } from "@/components/catalog/ProductCard";
import {
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/data/public-queries";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };

  const primaryImg =
    product.images?.find((i) => i.is_primary)?.image_url ||
    product.images?.[0]?.image_url ||
    "/images/cat-meditative.jpg";

  return {
    title: product.seo_title || `${product.name} (${product.sku})`,
    description: product.seo_description || product.short_description,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      title: product.seo_title || product.name,
      description: product.seo_description || product.short_description,
      images: [{ url: primaryImg, alt: product.name }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product, 4);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://sundaram-incense.example";
  const primaryImg =
    product.images?.find((i) => i.is_primary)?.image_url ||
    "/images/cat-meditative.jpg";

  // Product structured data strictly without fake ratings or fabricated reviews
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.short_description,
    image: primaryImg.startsWith("http")
      ? primaryImg
      : `${siteUrl}${primaryImg}`,
    category: product.category?.name || product.fragrance_family,
    brand: {
      "@type": "Brand",
      name: "Sundaram",
    },
  };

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
      ...(product.category
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: product.category.name,
              item: `${siteUrl}/categories/${product.category.slug}`,
            },
            {
              "@type": "ListItem",
              position: 4,
              name: product.name,
              item: `${siteUrl}/products/${product.slug}`,
            },
          ]
        : [
            {
              "@type": "ListItem",
              position: 3,
              name: product.name,
              item: `${siteUrl}/products/${product.slug}`,
            },
          ]),
    ],
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-16">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-muted"
        >
          <Link href="/" className="hover:text-plum">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link href="/products" className="hover:text-plum">
            Products
          </Link>
          {product.category && (
            <>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <Link
                href={`/categories/${product.category.slug}`}
                className="hover:text-plum"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="text-plum-deep font-medium">{product.name}</span>
        </nav>

        <ProductDetailView product={product} />

        {related.length > 0 && (
          <section className="space-y-6 border-t border-border-warm pt-12">
            <h2 className="font-serif text-3xl font-semibold text-plum-deep">
              Related Fragrances
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicShell>
  );
}
