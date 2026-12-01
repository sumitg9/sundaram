"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireStaffUser, hasAnyRole } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

const productPayloadSchema = z.object({
  id: z.string().uuid().optional(),
  category_id: z.string().uuid("Select a category"),
  subcategory_id: z.string().uuid().nullable().optional(),
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(160),
  sku: z.string().trim().min(2).max(80),
  short_description: z.string().trim().min(5).max(500),
  description: z.string().trim().min(5).max(5000),
  fragrance_family: z.string().trim().min(2).max(120),
  fragrance_notes: z.array(z.string().trim()).default([]),
  burn_time: z.string().trim().max(120).optional().nullable(),
  stick_count: z.string().trim().max(120).optional().nullable(),
  stick_length: z.string().trim().max(120).optional().nullable(),
  packaging_details: z.string().trim().max(300).optional().nullable(),
  badges: z.array(z.string().trim()).default([]),
  status: z.enum(["active", "draft", "discontinued", "seasonal"]),
  is_featured: z.boolean().default(false),
  is_bestseller: z.boolean().default(false),
  is_new_arrival: z.boolean().default(false),
  is_published: z.boolean().default(true),
  show_wholesale_info: z.boolean().default(true),
  wholesale_packaging: z.string().trim().max(300).optional().nullable(),
  moq: z.string().trim().max(150).optional().nullable(),
  bulk_supply_available: z.boolean().default(true),
  custom_packaging_available: z.boolean().default(false),
  manufacturing_lead_time: z.string().trim().max(150).optional().nullable(),
  supply_status: z.enum(["in_stock", "made_to_order", "bulk_ready", "limited"]),
  seo_title: z.string().trim().max(160).optional().nullable(),
  seo_description: z.string().trim().max(320).optional().nullable(),
  display_order: z.number().int().default(0),
  images: z
    .array(
      z.object({
        image_url: z.string().trim().min(1),
        alt_text: z.string().trim().default(""),
        is_primary: z.boolean().default(false),
      })
    )
    .default([]),
  features: z.array(z.string().trim().min(1)).default([]),
  pack_sizes: z
    .array(
      z.object({
        label: z.string().trim().min(1),
        stick_count: z.string().trim().optional().nullable(),
        net_weight: z.string().trim().optional().nullable(),
        packaging_type: z.string().trim().optional().nullable(),
      })
    )
    .default([]),
  variants: z
    .array(
      z.object({
        variant_name: z.string().trim().min(1),
        sku_suffix: z.string().trim().optional().nullable(),
        pack_format: z.string().trim().optional().nullable(),
        is_available: z.boolean().default(true),
      })
    )
    .default([]),
  // Super Admin only private fields
  internal_cost_notes: z.string().trim().optional().nullable(),
  raw_material_source: z.string().trim().optional().nullable(),
  internal_margin_notes: z.string().trim().optional().nullable(),
});

export type ProductPayload = z.infer<typeof productPayloadSchema>;

export async function saveProductAction(input: ProductPayload) {
  const staff = await requireStaffUser(["super_admin", "content_manager"]);
  const parsed = productPayloadSchema.safeParse({
    ...input,
    slug: slugify(input.slug || input.name),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Invalid product data.",
    };
  }

  const v = parsed.data;
  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  const productRow = {
    category_id: v.category_id,
    subcategory_id: v.subcategory_id || null,
    name: v.name,
    slug: v.slug,
    sku: v.sku,
    short_description: v.short_description,
    description: v.description,
    fragrance_family: v.fragrance_family,
    fragrance_notes: v.fragrance_notes,
    burn_time: v.burn_time || null,
    stick_count: v.stick_count || null,
    stick_length: v.stick_length || null,
    packaging_details: v.packaging_details || null,
    badges: v.badges,
    status: v.status,
    is_featured: v.is_featured,
    is_bestseller: v.is_bestseller,
    is_new_arrival: v.is_new_arrival,
    is_published: v.is_published,
    show_wholesale_info: v.show_wholesale_info,
    wholesale_packaging: v.wholesale_packaging || null,
    moq: v.moq || null,
    bulk_supply_available: v.bulk_supply_available,
    custom_packaging_available: v.custom_packaging_available,
    manufacturing_lead_time: v.manufacturing_lead_time || null,
    supply_status: v.supply_status,
    seo_title: v.seo_title || null,
    seo_description: v.seo_description || null,
    display_order: v.display_order,
  };

  let productId = v.id;

  if (productId) {
    const { error } = await supabase
      .from("products")
      .update(productRow)
      .eq("id", productId);
    if (error) return { error: error.message };
  } else {
    const { data: inserted, error } = await supabase
      .from("products")
      .insert(productRow)
      .select("id")
      .single();
    if (error || !inserted) {
      return { error: error?.message || "Failed to create product." };
    }
    productId = inserted.id;
  }

  // Replace child arrays cleanly
  await Promise.all([
    supabase.from("product_images").delete().eq("product_id", productId),
    supabase.from("product_features").delete().eq("product_id", productId),
    supabase.from("product_pack_sizes").delete().eq("product_id", productId),
    supabase.from("product_variants").delete().eq("product_id", productId),
  ]);

  if (v.images.length > 0) {
    const hasPrimary = v.images.some((i) => i.is_primary);
    await supabase.from("product_images").insert(
      v.images.map((img, idx) => ({
        product_id: productId!,
        image_url: img.image_url,
        alt_text: img.alt_text || `${v.name} image ${idx + 1}`,
        is_primary: hasPrimary ? img.is_primary : idx === 0,
        sort_order: idx,
      }))
    );
  }

  if (v.features.length > 0) {
    await supabase.from("product_features").insert(
      v.features.map((text, idx) => ({
        product_id: productId!,
        feature_text: text,
        sort_order: idx,
      }))
    );
  }

  if (v.pack_sizes.length > 0) {
    await supabase.from("product_pack_sizes").insert(
      v.pack_sizes.map((ps, idx) => ({
        product_id: productId!,
        label: ps.label,
        stick_count: ps.stick_count || null,
        net_weight: ps.net_weight || null,
        packaging_type: ps.packaging_type || null,
        sort_order: idx,
      }))
    );
  }

  if (v.variants.length > 0) {
    await supabase.from("product_variants").insert(
      v.variants.map((vr, idx) => ({
        product_id: productId!,
        variant_name: vr.variant_name,
        sku_suffix: vr.sku_suffix || null,
        pack_format: vr.pack_format || null,
        is_available: vr.is_available,
        sort_order: idx,
      }))
    );
  }

  if (
    hasAnyRole(staff, ["super_admin"]) &&
    (v.internal_cost_notes !== undefined ||
      v.raw_material_source !== undefined ||
      v.internal_margin_notes !== undefined)
  ) {
    await supabase.from("product_internal_details").upsert({
      product_id: productId!,
      internal_cost_notes: v.internal_cost_notes || null,
      raw_material_source: v.raw_material_source || null,
      internal_margin_notes: v.internal_margin_notes || null,
      updated_by: staff.id,
    });
  }

  await supabase.from("audit_logs").insert({
    actor_id: staff.id,
    action: v.id ? "product.updated" : "product.created",
    entity_type: "product",
    entity_id: productId,
    details: { sku: v.sku, name: v.name },
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${v.slug}`);
  revalidatePath("/admin/products");
  return { success: true, id: productId };
}

export async function toggleProductPublishAction(
  productId: string,
  isPublished: boolean
) {
  const staff = await requireStaffUser(["super_admin", "content_manager"]);
  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  const { error } = await supabase
    .from("products")
    .update({ is_published: isPublished })
    .eq("id", productId);

  if (error) return { error: error.message };

  await supabase.from("audit_logs").insert({
    actor_id: staff.id,
    action: isPublished ? "product.published" : "product.unpublished",
    entity_type: "product",
    entity_id: productId,
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin/products");
  return { success: true };
}

export async function deleteProductAction(productId: string) {
  const staff = await requireStaffUser(["super_admin", "content_manager"]);
  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId);
  if (error) return { error: error.message };

  await supabase.from("audit_logs").insert({
    actor_id: staff.id,
    action: "product.deleted",
    entity_type: "product",
    entity_id: productId,
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin/products");
  return { success: true };
}
