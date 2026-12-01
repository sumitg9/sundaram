"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye, MessageSquarePlus, ArrowUpRight } from "lucide-react";
import type { Product } from "@/types/database";

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  onEnquire?: (product: Product) => void;
}

export function ProductCard({
  product,
  onQuickView,
  onEnquire,
}: ProductCardProps) {
  const primaryImg =
    product.images?.find((img) => img.is_primary) ?? product.images?.[0];

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border-warm bg-ivory-card shadow-xs transition duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-xl">
      <div className="relative aspect-4/3 overflow-hidden bg-plum-deep/10">
        <Image
          src={primaryImg?.image_url || "/images/cat-meditative.jpg"}
          alt={primaryImg?.alt_text || `${product.name} incense stick pack`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />

        {/* Badges */}
        {product.badges.length > 0 && (
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {product.badges.slice(0, 2).map((badge) => (
              <span
                key={badge}
                className="rounded-full bg-plum-deep/85 backdrop-blur-xs px-2.5 py-0.5 text-[11px] font-semibold text-gold-light border border-gold/30"
              >
                {badge}
              </span>
            ))}
          </div>
        )}

        {/* Quick View overlay button */}
        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="absolute right-3 top-3 inline-flex min-h-10 min-w-10 items-center justify-center rounded-full bg-ivory-light/92 text-plum-deep shadow-md transition hover:bg-gold hover:text-plum-deep opacity-95 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold uppercase tracking-wider text-jade">
              {product.category?.name || product.fragrance_family}
            </span>
            <span className="font-mono text-muted">{product.sku}</span>
          </div>

          <h3 className="font-serif text-xl font-semibold text-plum-deep leading-snug">
            <Link
              href={`/products/${product.slug}`}
              className="hover:text-terracotta transition-colors"
            >
              {product.name}
            </Link>
          </h3>

          <p className="text-sm text-muted line-clamp-2 leading-relaxed">
            {product.short_description}
          </p>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-border-warm">
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-1 rounded-full border border-plum/25 px-3 py-2 text-xs font-semibold text-plum transition hover:bg-ivory"
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          {onEnquire ? (
            <button
              type="button"
              onClick={() => onEnquire(product)}
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-plum px-3 py-2 text-xs font-semibold text-ivory-light transition hover:bg-plum-deep"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
              Enquire Now
            </button>
          ) : (
            <Link
              href={`/products/${product.slug}#enquire`}
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-plum px-3 py-2 text-xs font-semibold text-ivory-light transition hover:bg-plum-deep"
            >
              Enquire Now
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
