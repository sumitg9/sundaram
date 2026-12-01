"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Edit3, Plus, Trash2, Upload, X } from "lucide-react";
import type { Category } from "@/types/database";
import {
  deleteCategoryAction,
  deleteSubcategoryAction,
  saveCategoryAction,
  saveSubcategoryAction,
  type CategoryInput,
} from "@/app/admin/categories/actions";
import { slugify } from "@/lib/utils";

const EMPTY_CATEGORY: CategoryInput = {
  name: "",
  slug: "",
  tagline: "",
  description: "",
  image_url: "/images/cat-meditative.jpg",
  accent_color: "#43213F",
  display_order: 0,
  is_published: true,
  seo_title: "",
  seo_description: "",
};

export function CategoryManager({
  categories,
}: {
  categories: Category[];
}) {
  const router = useRouter();
  const [catForm, setCatForm] = useState<CategoryInput>(EMPTY_CATEGORY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [subCategoryParentId, setSubCategoryParentId] = useState("");
  const [subName, setSubName] = useState("");
  const [subDesc, setSubDesc] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [reassignId, setReassignId] = useState("");

  const editorRef = useRef<HTMLDialogElement>(null);
  const subDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  function openNewCategory() {
    setCatForm({ ...EMPTY_CATEGORY, display_order: categories.length + 1 });
    editorRef.current?.showModal();
  }

  function openEditCategory(cat: Category) {
    setCatForm({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      tagline: cat.tagline ?? "",
      description: cat.description ?? "",
      image_url: cat.image_url ?? "",
      accent_color: cat.accent_color ?? "#43213F",
      display_order: cat.display_order,
      is_published: cat.is_published,
      seo_title: cat.seo_title ?? "",
      seo_description: cat.seo_description ?? "",
    });
    editorRef.current?.showModal();
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", "category-images");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) toast.error(json.error || "Upload failed");
      else {
        setCatForm((p) => ({ ...p, image_url: json.url }));
        toast.success("Category image uploaded.");
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveCategory(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveCategoryAction(catForm);
      if (res.error) toast.error(res.error);
      else {
        toast.success("Category saved.");
        editorRef.current?.close();
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleAddSubcategory(e: React.FormEvent) {
    e.preventDefault();
    const res = await saveSubcategoryAction({
      category_id: subCategoryParentId,
      name: subName,
      slug: slugify(subName),
      description: subDesc,
    });
    if (res.error) toast.error(res.error);
    else {
      toast.success("Subcategory added.");
      setSubName("");
      setSubDesc("");
      subDialogRef.current?.close();
      router.refresh();
    }
  }

  async function handleDeleteCategory() {
    if (!deleteTarget) return;
    const res = await deleteCategoryAction(
      deleteTarget.id,
      reassignId || undefined
    );
    if (res.error) toast.error(res.error);
    else {
      toast.success(`Deleted ${deleteTarget.name}.`);
      setDeleteTarget(null);
      deleteDialogRef.current?.close();
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-plum-deep">
            Categories &amp; Fragrances
          </h1>
          <p className="text-sm text-muted">
            Manage top-level fragrance collections, display order, SEO
            metadata, and nested subcategories.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewCategory}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-plum px-5 py-2.5 text-sm font-semibold text-ivory-light hover:bg-plum-deep"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Category
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {categories.map((cat) => (
          <article
            key={cat.id}
            className="rounded-2xl border border-border-warm bg-white p-5 space-y-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl border border-border-warm bg-ivory">
                  <Image
                    src={cat.image_url || "/images/cat-meditative.jpg"}
                    alt={cat.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-plum-deep">
                    {cat.name}
                  </h2>
                  <p className="text-xs font-mono text-muted">
                    /{cat.slug} • Order #{cat.display_order} •{" "}
                    {cat.product_count ?? 0} products
                  </p>
                </div>
              </div>

              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  cat.is_published
                    ? "bg-jade/12 text-jade"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {cat.is_published ? "Published" : "Hidden"}
              </span>
            </div>

            {cat.description && (
              <p className="text-sm text-muted">{cat.description}</p>
            )}

            {/* Subcategories */}
            <div className="rounded-xl bg-ivory/70 p-3.5 space-y-2.5 border border-border-warm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-plum">
                  Fragrances / Subcategories
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubCategoryParentId(cat.id);
                    subDialogRef.current?.showModal();
                  }}
                  className="text-xs font-semibold text-terracotta hover:underline"
                >
                  + Add Subcategory
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(cat.subcategories ?? []).map((sub) => (
                  <span
                    key={sub.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium border border-border-warm"
                  >
                    <span>{sub.name}</span>
                    <button
                      type="button"
                      aria-label={`Delete ${sub.name}`}
                      onClick={async () => {
                        const r = await deleteSubcategoryAction(sub.id);
                        if (r.error) toast.error(r.error);
                        else {
                          toast.success(`Removed ${sub.name}`);
                          router.refresh();
                        }
                      }}
                      className="text-muted hover:text-red-700"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => openEditCategory(cat)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border-warm px-3 py-1.5 text-xs font-semibold hover:bg-ivory"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(cat);
                  const fallback = categories.find((c) => c.id !== cat.id);
                  setReassignId(fallback?.id || "");
                  deleteDialogRef.current?.showModal();
                }}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Category Modal */}
      <dialog
        ref={editorRef}
        aria-labelledby="cat-editor-title"
        className="m-auto w-[min(94vw,38rem)] rounded-2xl border border-gold/30 bg-ivory-light p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border-warm pb-3 mb-5">
          <h1
            id="cat-editor-title"
            className="font-serif text-2xl font-semibold text-plum-deep"
          >
            {catForm.id ? "Edit Category" : "New Category"}
          </h1>
          <form method="dialog">
            <button
              type="submit"
              aria-label="Close category dialog"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-warm"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>

        <form onSubmit={handleSaveCategory} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Name *</label>
              <input
                type="text"
                required
                value={catForm.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setCatForm((p) => ({
                    ...p,
                    name,
                    slug: p.id ? p.slug : slugify(name),
                  }));
                }}
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Slug *</label>
              <input
                type="text"
                required
                value={catForm.slug}
                onChange={(e) =>
                  setCatForm((p) => ({ ...p, slug: e.target.value }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Tagline</label>
              <input
                type="text"
                value={catForm.tagline || ""}
                onChange={(e) =>
                  setCatForm((p) => ({ ...p, tagline: e.target.value }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Order</label>
              <input
                type="number"
                value={catForm.display_order}
                onChange={(e) =>
                  setCatForm((p) => ({
                    ...p,
                    display_order: Number(e.target.value || 0),
                  }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={catForm.description || ""}
              onChange={(e) =>
                setCatForm((p) => ({ ...p, description: e.target.value }))
              }
              className="w-full rounded-lg border border-border-warm bg-white p-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Category Image URL / Upload
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={catForm.image_url || ""}
                onChange={(e) =>
                  setCatForm((p) => ({ ...p, image_url: e.target.value }))
                }
                className="flex-1 min-h-10 rounded-lg border border-border-warm bg-white px-3 text-xs font-mono"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-plum px-3.5 text-xs font-semibold text-ivory-light">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                {uploading ? "..." : "Upload"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                SEO Title
              </label>
              <input
                type="text"
                value={catForm.seo_title || ""}
                onChange={(e) =>
                  setCatForm((p) => ({ ...p, seo_title: e.target.value }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                SEO Description
              </label>
              <input
                type="text"
                value={catForm.seo_description || ""}
                onChange={(e) =>
                  setCatForm((p) => ({ ...p, seo_description: e.target.value }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={catForm.is_published}
              onChange={(e) =>
                setCatForm((p) => ({ ...p, is_published: e.target.checked }))
              }
              className="accent-plum h-4 w-4"
            />
            <span>Published on Public Storefront</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="min-h-10 rounded-full bg-plum px-6 text-sm font-semibold text-ivory-light"
            >
              {saving ? "Saving..." : "Save Category"}
            </button>
          </div>
        </form>
      </dialog>

      {/* Subcategory Modal */}
      <dialog
        ref={subDialogRef}
        aria-labelledby="sub-dialog-title"
        className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-gold/30 bg-white p-6 shadow-2xl"
      >
        <h1
          id="sub-dialog-title"
          className="font-serif text-2xl font-semibold text-plum-deep mb-4"
        >
          Add Fragrance Subcategory
        </h1>
        <form onSubmit={handleAddSubcategory} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold mb-1">
              Fragrance Name *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Description
            </label>
            <input
              type="text"
              value={subDesc}
              onChange={(e) => setSubDesc(e.target.value)}
              className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => subDialogRef.current?.close()}
              className="min-h-10 rounded-full border border-border-warm px-4 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-10 rounded-full bg-plum px-5 text-xs font-semibold text-ivory-light"
            >
              Add
            </button>
          </div>
        </form>
      </dialog>

      {/* Delete Category Guard Dialog */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="del-cat-title"
        className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-border-warm bg-white p-6 shadow-2xl"
      >
        <h1
          id="del-cat-title"
          className="font-serif text-2xl font-semibold text-plum-deep"
        >
          Delete {deleteTarget?.name}?
        </h1>
        {(deleteTarget?.product_count ?? 0) > 0 ? (
          <div className="mt-3 space-y-3 text-sm">
            <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs">
              This category currently contains{" "}
              <strong>{deleteTarget?.product_count}</strong> product(s). Select
              a destination category to reassign them before deletion:
            </p>
            <select
              value={reassignId}
              onChange={(e) => setReassignId(e.target.value)}
              className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm bg-white"
            >
              <option value="">-- Select Reassignment Category --</option>
              {categories
                .filter((c) => c.id !== deleteTarget?.id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted">
            This removes the category and its empty subcategories.
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <form method="dialog">
            <button
              type="submit"
              className="min-h-10 rounded-full border border-border-warm px-4 text-xs font-semibold"
            >
              Cancel
            </button>
          </form>
          <button
            type="button"
            onClick={handleDeleteCategory}
            className="min-h-10 rounded-full bg-red-600 px-5 text-xs font-semibold text-white"
          >
            Confirm Delete
          </button>
        </div>
      </dialog>
    </div>
  );
}
