"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireStaffUser } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

const categorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(180).optional().nullable(),
  description: z.string().trim().max(1200).optional().nullable(),
  image_url: z.string().trim().max(500).optional().nullable(),
  accent_color: z.string().trim().max(30).optional().nullable(),
  display_order: z.number().int().default(0),
  is_published: z.boolean().default(true),
  seo_title: z.string().trim().max(160).optional().nullable(),
  seo_description: z.string().trim().max(320).optional().nullable(),
});

export type CategoryInput = z.infer<typeof categorySchema>;

export async function saveCategoryAction(input: CategoryInput) {
  const staff = await requireStaffUser(["super_admin", "content_manager"]);
  const parsed = categorySchema.safeParse({
    ...input,
    slug: slugify(input.slug || input.name),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid category." };
  }

  const v = parsed.data;
  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  const row = {
    name: v.name,
    slug: v.slug,
    tagline: v.tagline || null,
    description: v.description || null,
    image_url: v.image_url || null,
    accent_color: v.accent_color || "#43213F",
    display_order: v.display_order,
    is_published: v.is_published,
    seo_title: v.seo_title || null,
    seo_description: v.seo_description || null,
  };

  if (v.id) {
    const { error } = await supabase
      .from("categories")
      .update(row)
      .eq("id", v.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("categories").insert(row);
    if (error) return { error: error.message };
  }

  await supabase.from("audit_logs").insert({
    actor_id: staff.id,
    action: v.id ? "category.updated" : "category.created",
    entity_type: "category",
    entity_id: v.id || v.slug,
    details: { name: v.name },
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/categories/${v.slug}`);
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function deleteCategoryAction(
  categoryId: string,
  reassignToCategoryId?: string
) {
  const staff = await requireStaffUser(["super_admin", "content_manager"]);
  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", categoryId);

  if ((count ?? 0) > 0) {
    if (!reassignToCategoryId || reassignToCategoryId === categoryId) {
      return {
        error:
          "This category contains products. Select another category to reassign them before deletion.",
      };
    }
    const { error: reassignErr } = await supabase
      .from("products")
      .update({ category_id: reassignToCategoryId, subcategory_id: null })
      .eq("category_id", categoryId);
    if (reassignErr) return { error: reassignErr.message };
  }

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", categoryId);
  if (error) return { error: error.message };

  await supabase.from("audit_logs").insert({
    actor_id: staff.id,
    action: "category.deleted",
    entity_type: "category",
    entity_id: categoryId,
    details: { reassigned_to: reassignToCategoryId || null },
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function saveSubcategoryAction(input: {
  id?: string;
  category_id: string;
  name: string;
  slug: string;
  description?: string;
  display_order?: number;
  is_published?: boolean;
}) {
  const staff = await requireStaffUser(["super_admin", "content_manager"]);
  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  const slug = slugify(input.slug || input.name);
  if (!input.name.trim() || !slug) {
    return { error: "Subcategory name and slug are required." };
  }

  const row = {
    category_id: input.category_id,
    name: input.name.trim(),
    slug,
    description: input.description?.trim() || null,
    display_order: input.display_order ?? 0,
    is_published: input.is_published ?? true,
  };

  if (input.id) {
    const { error } = await supabase
      .from("subcategories")
      .update(row)
      .eq("id", input.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("subcategories").insert(row);
    if (error) return { error: error.message };
  }

  await supabase.from("audit_logs").insert({
    actor_id: staff.id,
    action: input.id ? "subcategory.updated" : "subcategory.created",
    entity_type: "subcategory",
    entity_id: input.id || slug,
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function deleteSubcategoryAction(subcategoryId: string) {
  await requireStaffUser(["super_admin", "content_manager"]);
  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  const { error } = await supabase
    .from("subcategories")
    .delete()
    .eq("id", subcategoryId);
  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin/categories");
  return { success: true };
}
