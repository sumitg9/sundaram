"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/types/database";
import { ProductCard } from "./ProductCard";
import { QuickViewDialog } from "./QuickViewDialog";
import { ProductEnquiryDialog } from "./ProductEnquiryDialog";
import { cn } from "@/lib/utils";

type FilterTab = "featured" | "bestsellers" | "new" | "all";

export function FeaturedProductsSection({ products }: { products: Product[] }) {
  const [tab, setTab] = useState<FilterTab>("featured");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );
  const [enquiryProduct, setEnquiryProduct] = useState<Product | null>(null);

  const filtered = products
    .filter((p) => {
      if (tab === "featured") return p.is_featured;
      if (tab === "bestsellers") return p.is_bestseller;
      if (tab === "new") return p.is_new_arrival;
      return true;
    })
    .slice(0, 8);

  const tabs: { id: FilterTab; label: string }[] = [
    { id: "featured", label: "Featured" },
    { id: "bestsellers", label: "Bestsellers" },
    { id: "new", label: "New Arrivals" },
    { id: "all", label: "Premium Collection" },
  ];

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
            Curated Agarbatti Range
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-plum-deep mt-2">
            Signature Fragrances
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Filter featured products"
          className="flex flex-wrap gap-2"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "min-h-10 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition",
                tab === t.id
                  ? "bg-plum text-ivory-light shadow-sm"
                  : "bg-ivory text-charcoal border border-border-warm hover:border-gold"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onQuickView={setQuickViewProduct}
            onEnquire={setEnquiryProduct}
          />
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link
          href="/products"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum px-7 py-3 text-sm font-semibold text-plum transition hover:bg-plum hover:text-ivory-light"
        >
          Explore Complete Catalogue
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <QuickViewDialog
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onEnquire={(p) => setEnquiryProduct(p)}
      />

      <ProductEnquiryDialog
        product={enquiryProduct}
        onClose={() => setEnquiryProduct(null)}
      />
    </div>
  );
}
