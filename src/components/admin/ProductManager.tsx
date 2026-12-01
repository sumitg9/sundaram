"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { Category, Product } from "@/types/database";
import {
  deleteProductAction,
  saveProductAction,
  toggleProductPublishAction,
  type ProductPayload,
} from "@/app/admin/products/actions";
import { cn, slugify } from "@/lib/utils";

interface ProductManagerProps {
  initialProducts: Product[];
  categories: Category[];
  isSuperAdmin: boolean;
  openNewOnLoad?: boolean;
}

const PAGE_SIZE = 10;

function buildEmptyForm(categories: Category[]): ProductPayload {
  const firstCat = categories[0];
  return {
    category_id: firstCat?.id || "",
    subcategory_id: firstCat?.subcategories?.[0]?.id || null,
    name: "",
    slug: "",
    sku: "",
    short_description: "",
    description: "",
    fragrance_family: firstCat?.name || "Meditative & Sacred",
    fragrance_notes: [],
    burn_time: "45 mins (approx.)",
    stick_count: "Configurable per pack",
    stick_length: "9 inches",
    packaging_details: "Protective inner sleeve & retail carton",
    badges: [],
    status: "active",
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: false,
    is_published: true,
    show_wholesale_info: true,
    wholesale_packaging: "Master Carton",
    moq: "Upon Wholesale Enquiry",
    bulk_supply_available: true,
    custom_packaging_available: false,
    manufacturing_lead_time: "Scheduled per order volume",
    supply_status: "in_stock",
    seo_title: "",
    seo_description: "",
    display_order: 0,
    images: [],
    features: ["Consistent burn profile formulated in-house"],
    pack_sizes: [
      {
        label: "Retail Standard Box",
        stick_count: "Standard",
        net_weight: "Configurable",
        packaging_type: "Moisture-sealed carton",
      },
    ],
    variants: [],
    internal_cost_notes: "",
    raw_material_source: "",
    internal_margin_notes: "",
  };
}

export function ProductManager({
  initialProducts,
  categories,
  isSuperAdmin,
  openNewOnLoad = false,
}: ProductManagerProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"order" | "name" | "newest">("order");
  const [page, setPage] = useState(1);

  const [formState, setFormState] = useState<ProductPayload>(() =>
    buildEmptyForm(categories)
  );
  const [notesInput, setNotesInput] = useState("");
  const [badgesInput, setBadgesInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const editorDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (openNewOnLoad && editorDialogRef.current && !editorDialogRef.current.open) {
      editorDialogRef.current.showModal();
    }
  }, [openNewOnLoad]);

  const filtered = useMemo(() => {
    let list = [...initialProducts];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.fragrance_family.toLowerCase().includes(q)
      );
    }
    if (catFilter) list = list.filter((p) => p.category_id === catFilter);
    if (statusFilter !== "all")
      list = list.filter((p) => p.status === statusFilter);

    if (sortBy === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortBy === "newest")
      list.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    else list.sort((a, b) => a.display_order - b.display_order);

    return list;
  }, [initialProducts, search, catFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  function openCreateModal() {
    const fresh = buildEmptyForm(categories);
    setFormState(fresh);
    setNotesInput("");
    setBadgesInput("");
    editorDialogRef.current?.showModal();
  }

  function openEditModal(product: Product) {
    setFormState({
      id: product.id,
      category_id: product.category_id,
      subcategory_id: product.subcategory_id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      short_description: product.short_description,
      description: product.description,
      fragrance_family: product.fragrance_family,
      fragrance_notes: product.fragrance_notes ?? [],
      burn_time: product.burn_time ?? "",
      stick_count: product.stick_count ?? "",
      stick_length: product.stick_length ?? "",
      packaging_details: product.packaging_details ?? "",
      badges: product.badges ?? [],
      status: product.status,
      is_featured: product.is_featured,
      is_bestseller: product.is_bestseller,
      is_new_arrival: product.is_new_arrival,
      is_published: product.is_published,
      show_wholesale_info: product.show_wholesale_info,
      wholesale_packaging: product.wholesale_packaging ?? "",
      moq: product.moq ?? "",
      bulk_supply_available: product.bulk_supply_available,
      custom_packaging_available: product.custom_packaging_available,
      manufacturing_lead_time: product.manufacturing_lead_time ?? "",
      supply_status: product.supply_status,
      seo_title: product.seo_title ?? "",
      seo_description: product.seo_description ?? "",
      display_order: product.display_order,
      images: (product.images ?? []).map((img) => ({
        image_url: img.image_url,
        alt_text: img.alt_text,
        is_primary: img.is_primary,
      })),
      features: (product.features ?? []).map((f) => f.feature_text),
      pack_sizes: (product.pack_sizes ?? []).map((ps) => ({
        label: ps.label,
        stick_count: ps.stick_count ?? "",
        net_weight: ps.net_weight ?? "",
        packaging_type: ps.packaging_type ?? "",
      })),
      variants: (product.variants ?? []).map((v) => ({
        variant_name: v.variant_name,
        sku_suffix: v.sku_suffix ?? "",
        pack_format: v.pack_format ?? "",
        is_available: v.is_available,
      })),
      internal_cost_notes: "",
      raw_material_source: "",
      internal_margin_notes: "",
    });
    setNotesInput((product.fragrance_notes ?? []).join(", "));
    setBadgesInput((product.badges ?? []).join(", "));
    editorDialogRef.current?.showModal();
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("bucket", "product-images");
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const json = await res.json();
        if (!res.ok) {
          toast.error(json.error || `Failed to upload ${file.name}`);
          continue;
        }
        setFormState((prev) => ({
          ...prev,
          images: [
            ...prev.images,
            {
              image_url: json.url,
              alt_text: prev.name || file.name,
              is_primary: prev.images.length === 0,
            },
          ],
        }));
      }
      toast.success("Image(s) uploaded.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function moveImage(index: number, delta: -1 | 1) {
    setFormState((prev) => {
      const next = [...prev.images];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, images: next };
    });
  }

  function setPrimaryImage(index: number) {
    setFormState((prev) => ({
      ...prev,
      images: prev.images.map((img, i) => ({
        ...img,
        is_primary: i === index,
      })),
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: ProductPayload = {
        ...formState,
        slug: slugify(formState.slug || formState.name),
        fragrance_notes: notesInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        badges: badgesInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await saveProductAction(payload);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success(
        formState.id ? "Product updated." : "Product created successfully."
      );
      editorDialogRef.current?.close();
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(product: Product) {
    const res = await toggleProductPublishAction(
      product.id,
      !product.is_published
    );
    if (res.error) toast.error(res.error);
    else {
      toast.success(
        product.is_published ? "Product unpublished." : "Product published."
      );
      router.refresh();
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const res = await deleteProductAction(deleteTarget.id);
    if (res.error) toast.error(res.error);
    else {
      toast.success(`Deleted ${deleteTarget.name}.`);
      setDeleteTarget(null);
      deleteDialogRef.current?.close();
      router.refresh();
    }
  }

  const currentSubcategories =
    categories.find((c) => c.id === formState.category_id)?.subcategories ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-plum-deep">
            Product Management
          </h1>
          <p className="text-sm text-muted">
            Create, organize, upload imagery, and configure wholesale visibility
            for every SKU.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-plum px-5 py-2.5 text-sm font-semibold text-ivory-light hover:bg-plum-deep"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Product
        </button>
      </div>

      {/* Filters */}
      <search className="rounded-2xl border border-border-warm bg-white p-4 grid gap-3 sm:grid-cols-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search products"
            placeholder="Search name or SKU..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full min-h-10 rounded-lg border border-border-warm pl-9 pr-3 text-sm"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value);
            setPage(1);
          }}
          className="min-h-10 rounded-lg border border-border-warm px-3 text-sm bg-white"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="min-h-10 rounded-lg border border-border-warm px-3 text-sm bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="seasonal">Seasonal</option>
          <option value="discontinued">Discontinued</option>
        </select>

        <select
          aria-label="Sort products"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "order" | "name" | "newest")}
          className="min-h-10 rounded-lg border border-border-warm px-3 text-sm bg-white"
        >
          <option value="order">Sort: Display Order</option>
          <option value="name">Sort: Name A–Z</option>
          <option value="newest">Sort: Newest</option>
        </select>
      </search>

      {/* Product Table */}
      <div className="rounded-2xl border border-border-warm bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-warm bg-ivory/60 text-xs uppercase text-muted">
              <th scope="col" className="py-3 px-4">Product</th>
              <th scope="col" className="py-3 px-4">SKU</th>
              <th scope="col" className="py-3 px-4">Category</th>
              <th scope="col" className="py-3 px-4">Status</th>
              <th scope="col" className="py-3 px-4">Visibility</th>
              <th scope="col" className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-warm">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-muted">
                  No products found.
                </td>
              </tr>
            ) : (
              paginated.map((p) => {
                const thumb =
                  p.images?.find((i) => i.is_primary) ?? p.images?.[0];
                return (
                  <tr key={p.id} className="hover:bg-ivory/35">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-border-warm bg-ivory">
                          <Image
                            src={thumb?.image_url || "/images/cat-meditative.jpg"}
                            alt={p.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-plum-deep">
                            {p.name}
                          </p>
                          <p className="text-xs text-muted">
                            {p.subcategory?.name || p.fragrance_family}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">{p.sku}</td>
                    <td className="py-3 px-4 text-xs">
                      {p.category?.name || p.fragrance_family}
                    </td>
                    <td className="py-3 px-4 text-xs capitalize">{p.status}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(p)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
                          p.is_published
                            ? "bg-jade/12 text-jade"
                            : "bg-gray-100 text-gray-600"
                        )}
                      >
                        {p.is_published ? (
                          <>
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Published
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            Hidden
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        aria-label={`Edit ${p.name}`}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border-warm px-3 py-1.5 text-xs font-semibold hover:bg-ivory"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteTarget(p);
                          deleteDialogRef.current?.showModal();
                        }}
                        aria-label={`Delete ${p.name}`}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setPage(n)}
              className={cn(
                "min-h-9 min-w-9 rounded-full text-xs font-semibold",
                safePage === n
                  ? "bg-plum text-ivory-light"
                  : "border border-border-warm bg-white"
              )}
            >
              {n}
            </button>
          ))}
        </div>
      )}

      {/* Product Add/Edit Modal Dialog */}
      <dialog
        ref={editorDialogRef}
        aria-labelledby="product-editor-title"
        className="m-auto w-[min(96vw,56rem)] max-h-[90vh] overflow-y-auto rounded-2xl border border-gold/30 bg-ivory-light p-6 sm:p-8 text-charcoal shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border-warm pb-4 mb-6">
          <h1
            id="product-editor-title"
            className="font-serif text-2xl sm:text-3xl font-semibold text-plum-deep"
          >
            {formState.id ? `Edit ${formState.name}` : "Add New Product"}
          </h1>
          <form method="dialog">
            <button
              type="submit"
              aria-label="Close product editor"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-warm"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setFormState((p) => ({
                    ...p,
                    name,
                    slug: p.id ? p.slug : slugify(name),
                  }));
                }}
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">SKU *</label>
              <input
                type="text"
                required
                value={formState.sku}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, sku: e.target.value }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={formState.slug}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, slug: e.target.value }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Category *
              </label>
              <select
                value={formState.category_id}
                onChange={(e) => {
                  const cat = categories.find((c) => c.id === e.target.value);
                  setFormState((p) => ({
                    ...p,
                    category_id: e.target.value,
                    fragrance_family: cat?.name || p.fragrance_family,
                    subcategory_id: cat?.subcategories?.[0]?.id || null,
                  }));
                }}
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Fragrance / Subcategory
              </label>
              <select
                value={formState.subcategory_id || ""}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    subcategory_id: e.target.value || null,
                  }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              >
                <option value="">None</option>
                {currentSubcategories.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Short Description *
            </label>
            <input
              type="text"
              required
              value={formState.short_description}
              onChange={(e) =>
                setFormState((p) => ({
                  ...p,
                  short_description: e.target.value,
                }))
              }
              className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Full Description *
            </label>
            <textarea
              rows={3}
              required
              value={formState.description}
              onChange={(e) =>
                setFormState((p) => ({ ...p, description: e.target.value }))
              }
              className="w-full rounded-lg border border-border-warm bg-white p-3 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Fragrance Notes (comma separated)
              </label>
              <input
                type="text"
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                placeholder="Sandalwood, Warm Amber, Vetiver"
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Badges (comma separated)
              </label>
              <input
                type="text"
                value={badgesInput}
                onChange={(e) => setBadgesInput(e.target.value)}
                placeholder="Bestseller, Signature Blend"
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>
          </div>

          {/* Specifications */}
          <div className="grid sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Burn Time
              </label>
              <input
                type="text"
                value={formState.burn_time || ""}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, burn_time: e.target.value }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Stick Count
              </label>
              <input
                type="text"
                value={formState.stick_count || ""}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, stick_count: e.target.value }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Stick Length
              </label>
              <input
                type="text"
                value={formState.stick_length || ""}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, stick_length: e.target.value }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Status</label>
              <select
                value={formState.status}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    status: e.target.value as ProductPayload["status"],
                  }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="seasonal">Seasonal</option>
                <option value="discontinued">Discontinued</option>
              </select>
            </div>
          </div>

          {/* Flags */}
          <div className="flex flex-wrap gap-4 rounded-xl border border-border-warm bg-white p-4 text-xs font-medium">
            {[
              { key: "is_published", label: "Published" },
              { key: "is_featured", label: "Featured" },
              { key: "is_bestseller", label: "Bestseller" },
              { key: "is_new_arrival", label: "New Arrival" },
              { key: "show_wholesale_info", label: "Show Wholesale Info Publicly" },
              { key: "bulk_supply_available", label: "Bulk Supply Available" },
              { key: "custom_packaging_available", label: "Custom Packaging" },
            ].map((flag) => (
              <label key={flag.key} className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(
                    formState[flag.key as keyof ProductPayload]
                  )}
                  onChange={(e) =>
                    setFormState((p) => ({
                      ...p,
                      [flag.key]: e.target.checked,
                    }))
                  }
                  className="accent-plum h-4 w-4"
                />
                <span>{flag.label}</span>
              </label>
            ))}
          </div>

          {/* Wholesale Details */}
          <div className="grid sm:grid-cols-3 gap-4 rounded-xl border border-border-warm bg-ivory/60 p-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Wholesale Packaging
              </label>
              <input
                type="text"
                value={formState.wholesale_packaging || ""}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    wholesale_packaging: e.target.value,
                  }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Minimum Order Quantity (MOQ)
              </label>
              <input
                type="text"
                value={formState.moq || ""}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, moq: e.target.value }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Supply Status
              </label>
              <select
                value={formState.supply_status}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    supply_status: e.target.value as ProductPayload["supply_status"],
                  }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              >
                <option value="in_stock">In Stock</option>
                <option value="bulk_ready">Bulk Ready</option>
                <option value="made_to_order">Made to Order</option>
                <option value="limited">Limited Batch</option>
              </select>
            </div>
          </div>

          {/* Images Manager */}
          <div className="space-y-3 rounded-xl border border-border-warm bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-plum">
                Product Photographs (Upload, Reorder &amp; Set Primary)
              </p>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-plum px-4 py-1.5 text-xs font-semibold text-ivory-light hover:bg-plum-deep">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                {uploading ? "Uploading..." : "Upload Photos"}
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            {formState.images.length === 0 ? (
              <p className="text-xs text-muted">
                No custom photographs added yet. Upload files above or add a
                local path like <code>/images/cat-meditative.jpg</code>.
              </p>
            ) : (
              <ul className="space-y-2">
                {formState.images.map((img, idx) => (
                  <li
                    key={`${img.image_url}-${idx}`}
                    className="flex flex-wrap items-center gap-3 rounded-lg border border-border-warm p-2 text-xs"
                  >
                    <Image
                      src={img.image_url}
                      alt={img.alt_text || "Product thumbnail"}
                      width={48}
                      height={36}
                      className="h-10 w-12 rounded object-cover"
                    />
                    <input
                      type="text"
                      value={img.image_url}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormState((p) => ({
                          ...p,
                          images: p.images.map((item, i) =>
                            i === idx ? { ...item, image_url: val } : item
                          ),
                        }));
                      }}
                      className="flex-1 min-w-44 rounded border border-border-warm px-2 py-1 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setPrimaryImage(idx)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold",
                        img.is_primary
                          ? "bg-gold text-plum-deep"
                          : "border border-border-warm text-muted"
                      )}
                    >
                      <Star className="h-3 w-3" aria-hidden="true" />
                      {img.is_primary ? "Primary" : "Set Primary"}
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(idx, -1)}
                      aria-label="Move image up"
                      className="rounded border border-border-warm p-1"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(idx, 1)}
                      aria-label="Move image down"
                      className="rounded border border-border-warm p-1"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormState((p) => ({
                          ...p,
                          images: p.images.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Remove image"
                      className="rounded border border-red-200 p-1 text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              onClick={() =>
                setFormState((p) => ({
                  ...p,
                  images: [
                    ...p.images,
                    {
                      image_url: "/images/cat-meditative.jpg",
                      alt_text: p.name || "Sundaram product",
                      is_primary: p.images.length === 0,
                    },
                  ],
                }))
              }
              className="text-xs font-semibold text-plum hover:underline"
            >
              + Add Image by Path / URL
            </button>
          </div>

          {/* Pack Sizes & SEO */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                SEO Title
              </label>
              <input
                type="text"
                value={formState.seo_title || ""}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, seo_title: e.target.value }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                SEO Meta Description
              </label>
              <input
                type="text"
                value={formState.seo_description || ""}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    seo_description: e.target.value,
                  }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>
          </div>

          {isSuperAdmin && (
            <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-900">
                Internal Manufacturing Notes (Super Admin Only — Never Public)
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Internal cost notes"
                  value={formState.internal_cost_notes || ""}
                  onChange={(e) =>
                    setFormState((p) => ({
                      ...p,
                      internal_cost_notes: e.target.value,
                    }))
                  }
                  className="w-full min-h-10 rounded-lg border border-amber-300 bg-white px-3 text-xs"
                />
                <input
                  type="text"
                  placeholder="Private supplier / raw material source"
                  value={formState.raw_material_source || ""}
                  onChange={(e) =>
                    setFormState((p) => ({
                      ...p,
                      raw_material_source: e.target.value,
                    }))
                  }
                  className="w-full min-h-10 rounded-lg border border-amber-300 bg-white px-3 text-xs"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-border-warm pt-4">
            <button
              type="button"
              onClick={() => editorDialogRef.current?.close()}
              className="min-h-11 rounded-full border border-border-warm px-5 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-11 rounded-full bg-plum px-7 text-sm font-semibold text-ivory-light hover:bg-plum-deep disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      </dialog>

      {/* Delete Confirmation Modal */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="delete-product-title"
        className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-border-warm bg-white p-6 text-charcoal shadow-2xl"
      >
        <h1
          id="delete-product-title"
          className="font-serif text-2xl font-semibold text-plum-deep"
        >
          Delete Product?
        </h1>
        <p className="mt-2 text-sm text-muted">
          This permanently removes{" "}
          <strong>{deleteTarget?.name}</strong> ({deleteTarget?.sku}) and its
          gallery entries.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <form method="dialog">
            <button
              type="submit"
              autoFocus
              className="min-h-10 rounded-full border border-border-warm px-4 text-xs font-semibold"
            >
              Cancel
            </button>
          </form>
          <button
            type="button"
            onClick={confirmDelete}
            className="min-h-10 rounded-full bg-red-600 px-5 text-xs font-semibold text-white hover:bg-red-700"
          >
            Confirm Delete
          </button>
        </div>
      </dialog>
    </div>
  );
}
