"use server";

import { revalidatePath } from "next/cache";
import { requireStaffUser } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";

export async function saveHomepageSectionAction(input: {
  section_key: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  body: string;
  cta_primary_label: string;
  cta_primary_href: string;
  cta_secondary_label: string;
  cta_secondary_href: string;
  image_url: string;
}) {
  const staff = await requireStaffUser(["super_admin", "content_manager"]);
  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  const { error } = await supabase.from("homepage_sections").upsert(
    {
      section_key: input.section_key,
      eyebrow: input.eyebrow || null,
      title: input.title,
      subtitle: input.subtitle || null,
      body: input.body || null,
      cta_primary_label: input.cta_primary_label || null,
      cta_primary_href: input.cta_primary_href || null,
      cta_secondary_label: input.cta_secondary_label || null,
      cta_secondary_href: input.cta_secondary_href || null,
      image_url: input.image_url || null,
      is_published: true,
    },
    { onConflict: "section_key" }
  );

  if (error) return { error: error.message };

  await supabase.from("audit_logs").insert({
    actor_id: staff.id,
    action: "cms.section_updated",
    entity_type: "homepage_section",
    entity_id: input.section_key,
  });

  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/manufacturing");
  revalidatePath("/wholesale");
  revalidatePath("/admin/content");
  return { success: true };
}

export async function saveManufacturingCapabilityAction(input: {
  id?: string;
  section_key: string;
  title: string;
  subtitle: string;
  description: string;
  metric_value: string;
  metric_label: string;
  image_url: string;
  step_number: number;
}) {
  const staff = await requireStaffUser(["super_admin", "content_manager"]);
  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  const row = {
    section_key: input.section_key,
    title: input.title,
    subtitle: input.subtitle || null,
    description: input.description,
    metric_value: input.metric_value || null,
    metric_label: input.metric_label || null,
    image_url: input.image_url || null,
    step_number: input.step_number,
    display_order: input.step_number,
    is_published: true,
  };

  const { error } = input.id
    ? await supabase
        .from("manufacturing_capabilities")
        .update(row)
        .eq("id", input.id)
    : await supabase.from("manufacturing_capabilities").insert(row);

  if (error) return { error: error.message };

  await supabase.from("audit_logs").insert({
    actor_id: staff.id,
    action: "cms.manufacturing_updated",
    entity_type: "manufacturing_capability",
    entity_id: input.section_key,
  });

  revalidatePath("/");
  revalidatePath("/manufacturing");
  revalidatePath("/admin/content");
  return { success: true };
}

export async function saveTestimonialAction(input: {
  id?: string;
  author_name: string;
  business_name: string;
  role_title: string;
  location: string;
  quote: string;
  partner_type: string;
  is_approved: boolean;
}) {
  const staff = await requireStaffUser(["super_admin", "content_manager"]);
  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  const row = {
    author_name: input.author_name,
    business_name: input.business_name || null,
    role_title: input.role_title || null,
    location: input.location || null,
    quote: input.quote,
    partner_type: input.partner_type || "Retailer",
    is_approved: input.is_approved,
  };

  const { error } = input.id
    ? await supabase.from("testimonials").update(row).eq("id", input.id)
    : await supabase.from("testimonials").insert(row);

  if (error) return { error: error.message };

  await supabase.from("audit_logs").insert({
    actor_id: staff.id,
    action: "cms.testimonial_saved",
    entity_type: "testimonial",
    entity_id: input.id || input.author_name,
  });

  revalidatePath("/");
  revalidatePath("/admin/content");
  return { success: true };
}

export async function deleteTestimonialAction(id: string) {
  await requireStaffUser(["super_admin", "content_manager"]);
  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  const { error } = await supabase.from("testimonials").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/admin/content");
  return { success: true };
}

export async function saveSiteSettingAction(
  settingKey: string,
  settingValue: Record<string, unknown>
) {
  const staff = await requireStaffUser(["super_admin", "content_manager"]);
  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  const { error } = await supabase
    .from("site_settings")
    .update({
      setting_value: settingValue,
      updated_by: staff.id,
    })
    .eq("setting_key", settingKey);

  if (error) return { error: error.message };

  await supabase.from("audit_logs").insert({
    actor_id: staff.id,
    action: "cms.setting_updated",
    entity_type: "site_setting",
    entity_id: settingKey,
  });

  revalidatePath("/", "layout");
  revalidatePath("/contact");
  revalidatePath("/admin/content");
  return { success: true };
}
