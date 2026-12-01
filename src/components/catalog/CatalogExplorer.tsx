"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X, FileDown } from "lucide-react";
import Link from "next/link";
import type { Category, Product } from "@/types/database";
import { ProductCard } from "./ProductCard";
import { QuickViewDialog } from "./QuickViewDialog";
import { ProductEnquiryDialog } from "./ProductEnquiryDialog";
import { cn } from "@/lib/utils";

interface CatalogExplorerProps {
  products: Product[];
  categories: Category[];
  initialCategorySlug?: string;
  initialFragranceSlug?: string;
  lockCategory?: boolean;
}

const PAGE_SIZE = 8;

export function CatalogExplorer({
  products,
  categories,
  initialCategorySlug = "",
  initialFragranceSlug = "",
  lockCategory = false,
}: CatalogExplorerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categorySlug, setCategorySlug] = useState(initialCategorySlug);
  const [fragranceSlug, setFragranceSlug] = useState(initialFragranceSlug);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"order" | "name" | "newest">("order");
  const [page, setPage] = useState(1);

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );
  const [enquiryProduct, setEnquiryProduct] = useState<Product | null>(null);

  const availableFragrances = useMemo(() => {
    const relevantCats = categorySlug
      ? categories.filter((c) => c.slug === categorySlug)
      : categories;
    return relevantCats.flatMap((c) => c.subcategories ?? []);
  }, [categories, categorySlug]);

  const filtered = useMemo(() => {
    let list = [...products];

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.short_description.toLowerCase().includes(q) ||
          p.fragrance_family.toLowerCase().includes(q) ||
          p.fragrance_notes.some((n) => n.toLowerCase().includes(q)) ||
          (p.subcategory?.name.toLowerCase().includes(q) ?? false)
      );
    }

    if (categorySlug) {
      list = list.filter((p) => p.category?.slug === categorySlug);
    }

    if (fragranceSlug) {
      list = list.filter(
        (p) =>
          p.subcategory?.slug === fragranceSlug ||
          p.fragrance_notes.some(
            (n) => n.toLowerCase().replace(/\s+/g, "-") === fragranceSlug
          )
      );
    }

    if (statusFilter !== "all") {
      list = list.filter((p) => p.status === statusFilter);
    }

    if (featuredOnly) {
      list = list.filter((p) => p.is_featured);
    }

    if (sortBy === "name") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "newest") {
      list.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    } else {
      list.sort((a, b) => a.display_order - b.display_order);
    }

    return list;
  }, [
    products,
    searchQuery,
    categorySlug,
    fragranceSlug,
    statusFilter,
    featuredOnly,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  function resetFilters() {
    setSearchQuery("");
    if (!lockCategory) setCategorySlug("");
    setFragranceSlug("");
    setStatusFilter("all");
    setFeaturedOnly(false);
    setSortBy("order");
    setPage(1);
  }

  return (
    <div className="space-y-8">
      {/* Search & Filter Controls */}
      <search className="rounded-2xl border border-border-warm bg-ivory-card p-5 sm:p-6 shadow-xs space-y-4">
        <div className="grid gap-4 md:grid-cols-12 items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="catalog-search"
              className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
            >
              Search Fragrance or SKU
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
                aria-hidden="true"
              />
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search Sandalwood, Mogra, Oudh, or SKU..."
                className="w-full min-h-11 rounded-xl border border-border-warm bg-white pl-10 pr-4 text-sm"
              />
            </div>
          </div>

          {!lockCategory && (
            <div className="md:col-span-3">
              <label
                htmlFor="catalog-category"
                className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
              >
                Category
              </label>
              <select
                id="catalog-category"
                value={categorySlug}
                onChange={(e) => {
                  setCategorySlug(e.target.value);
                  setFragranceSlug("");
                  setPage(1);
                }}
                className="w-full min-h-11 rounded-xl border border-border-warm bg-white px-3 text-sm"
              >
                <option value="">All Collections</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className={lockCategory ? "md:col-span-4" : "md:col-span-2"}>
            <label
              htmlFor="catalog-fragrance"
              className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
            >
              Fragrance
            </label>
            <select
              id="catalog-fragrance"
              value={fragranceSlug}
              onChange={(e) => {
                setFragranceSlug(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-11 rounded-xl border border-border-warm bg-white px-3 text-sm"
            >
              <option value="">All Notes</option>
              {availableFragrances.map((sub) => (
                <option key={sub.id} value={sub.slug}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div className={lockCategory ? "md:col-span-3" : "md:col-span-2"}>
            <label
              htmlFor="catalog-sort"
              className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
            >
              Sort By
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "order" | "name" | "newest")
              }
              className="w-full min-h-11 rounded-xl border border-border-warm bg-white px-3 text-sm"
            >
              <option value="order">Curated Order</option>
              <option value="name">Name (A–Z)</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-warm">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Filters:
            </span>

            <select
              aria-label="Filter by product status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="min-h-9 rounded-full border border-border-warm bg-white px-3 text-xs font-medium"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Range</option>
              <option value="seasonal">Seasonal Edition</option>
            </select>

            <label className="inline-flex items-center gap-2 rounded-full border border-border-warm bg-white px-3.5 py-1.5 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={featuredOnly}
                onChange={(e) => {
                  setFeaturedOnly(e.target.checked);
                  setPage(1);
                }}
                className="accent-plum h-3.5 w-3.5"
              />
              <span>Featured Only</span>
            </label>

            {(searchQuery ||
              (!lockCategory && categorySlug) ||
              fragranceSlug ||
              statusFilter !== "all" ||
              featuredOnly) && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-terracotta hover:bg-ivory"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs text-muted">
            <span aria-live="polite">
              Showing <strong className="text-charcoal">{filtered.length}</strong>{" "}
              {filtered.length === 1 ? "product" : "products"}
            </span>
            <Link
              href="/api/catalogue/pdf"
              className="inline-flex items-center gap-1.5 font-semibold text-plum hover:text-terracotta"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              PDF Catalogue
            </Link>
          </div>
        </div>
      </search>

      {/* Product Grid */}
      {paginated.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gold/50 bg-ivory/60 px-6 py-14 text-center space-y-3">
          <h2 className="font-serif text-2xl font-semibold text-plum-deep">
            No matching fragrances found
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            Try clearing one of your active filters or search terms to view the
            full Sundaram collection.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-10 items-center rounded-full bg-plum px-5 py-2 text-xs font-semibold text-ivory-light"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {paginated.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={setQuickViewProduct}
              onEnquire={setEnquiryProduct}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Catalogue pagination"
          className="flex items-center justify-center gap-2 pt-2"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="min-h-10 rounded-full border border-border-warm px-4 text-xs font-semibold disabled:opacity-40 hover:bg-ivory"
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
            (pageNum) => (
              <button
                key={pageNum}
                type="button"
                aria-current={safePage === pageNum ? "page" : undefined}
                onClick={() => setPage(pageNum)}
                className={cn(
                  "min-h-10 min-w-10 rounded-full text-xs font-semibold transition",
                  safePage === pageNum
                    ? "bg-plum text-ivory-light"
                    : "border border-border-warm hover:bg-ivory"
                )}
              >
                {pageNum}
              </button>
            )
          )}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="min-h-10 rounded-full border border-border-warm px-4 text-xs font-semibold disabled:opacity-40 hover:bg-ivory"
          >
            Next
          </button>
        </nav>
      )}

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
