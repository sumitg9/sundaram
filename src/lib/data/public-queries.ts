import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/config";
import type {
  BusinessContactSettings,
  Category,
  HomepageSection,
  ManufacturingCapability,
  Product,
  SeoDefaultsSettings,
  SocialLinksSettings,
  Subcategory,
  Testimonial,
} from "@/types/database";
import {
  SEED_CATEGORIES,
  SEED_CONTACT_SETTINGS,
  SEED_HOMEPAGE_SECTIONS,
  SEED_MANUFACTURING,
  SEED_PRODUCTS,
  SEED_SEO_DEFAULTS,
  SEED_SOCIAL_LINKS,
  SEED_SUBCATEGORIES,
  SEED_TESTIMONIALS,
} from "./seed";

// Public column projection for products — strictly excludes internal manufacturing/cost tables
const PUBLIC_PRODUCT_SELECT = `
  id, category_id, subcategory_id, name, slug, sku,
  short_description, description, fragrance_family, fragrance_notes,
  burn_time, stick_count, stick_length, packaging_details,
  badges, status, is_featured, is_bestseller, is_new_arrival, is_published,
  show_wholesale_info, wholesale_packaging, moq, bulk_supply_available,
  custom_packaging_available, manufacturing_lead_time, supply_status,
  seo_title, seo_description, display_order, created_at, updated_at,
  category:categories(id, name, slug, tagline, accent_color),
  subcategory:subcategories(id, category_id, name, slug),
  images:product_images(id, product_id, image_url, alt_text, is_primary, sort_order),
  features:product_features(id, product_id, feature_text, sort_order),
  pack_sizes:product_pack_sizes(id, product_id, label, stick_count, net_weight, packaging_type, sort_order),
  variants:product_variants(id, product_id, variant_name, sku_suffix, pack_format, is_available, sort_order)
`;

function sanitizeWholesaleFields(product: Product): Product {
  // Respect configurable public visibility for wholesale details
  if (!product.show_wholesale_info) {
    return {
      ...product,
      wholesale_packaging: null,
      moq: null,
      manufacturing_lead_time: null,
    };
  }
  return product;
}

export async function getPublishedCategories(): Promise<Category[]> {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return SEED_CATEGORIES.map((cat) => ({
      ...cat,
      subcategories: SEED_SUBCATEGORIES.filter((s) => s.category_id === cat.id),
      product_count: SEED_PRODUCTS.filter((p) => p.category_id === cat.id).length,
    }));
  }

  const supabase = await createClient();
  if (!supabase) return SEED_CATEGORIES;

  const { data, error } = await supabase
    .from("categories")
    .select(
      `id, name, slug, tagline, description, image_url, accent_color, display_order, is_published, seo_title, seo_description,
       subcategories:subcategories(id, category_id, name, slug, description, display_order, is_published)`
    )
    .eq("is_published", true)
    .order("display_order", { ascending: true });

  if (error || !data || data.length === 0) {
    return SEED_CATEGORIES.map((cat) => ({
      ...cat,
      subcategories: SEED_SUBCATEGORIES.filter((s) => s.category_id === cat.id),
    }));
  }

  return data.map((c) => ({
    ...c,
    subcategories: ((c.subcategories as Subcategory[]) ?? [])
      .filter((s) => s.is_published)
      .sort((a, b) => a.display_order - b.display_order),
  }));
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await getPublishedCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export interface ProductFilterParams {
  search?: string;
  categorySlug?: string;
  fragranceSlug?: string;
  status?: string;
  featuredOnly?: boolean;
  bestsellersOnly?: boolean;
  newArrivalsOnly?: boolean;
  sort?: "name" | "newest" | "order";
  page?: number;
  pageSize?: number;
}

export async function getPublishedProducts(
  filters: ProductFilterParams = {}
): Promise<{ items: Product[]; total: number; page: number; pageSize: number }> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(48, Math.max(1, filters.pageSize ?? 12));

  const { isConfigured } = getSupabaseEnv();
  let allProducts: Product[] | null = null;

  if (isConfigured) {
    const supabase = await createClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("products")
        .select(PUBLIC_PRODUCT_SELECT)
        .eq("is_published", true)
        .order("display_order", { ascending: true });

      if (!error && data && data.length > 0) {
        allProducts = (data as unknown as Product[]).map((p) =>
          sanitizeWholesaleFields({
            ...p,
            images: [...(p.images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
            features: [...(p.features ?? [])].sort((a, b) => a.sort_order - b.sort_order),
            pack_sizes: [...(p.pack_sizes ?? [])].sort((a, b) => a.sort_order - b.sort_order),
            variants: [...(p.variants ?? [])].sort((a, b) => a.sort_order - b.sort_order),
          })
        );
      }
    }
  }

  let list = allProducts ?? SEED_PRODUCTS.map(sanitizeWholesaleFields);

  if (filters.search && filters.search.trim().length > 0) {
    const q = filters.search.trim().toLowerCase();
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

  if (filters.categorySlug) {
    list = list.filter((p) => p.category?.slug === filters.categorySlug);
  }

  if (filters.fragranceSlug) {
    list = list.filter(
      (p) =>
        p.subcategory?.slug === filters.fragranceSlug ||
        p.fragrance_notes.some(
          (n) => n.toLowerCase().replace(/\s+/g, "-") === filters.fragranceSlug
        )
    );
  }

  if (filters.status && filters.status !== "all") {
    list = list.filter((p) => p.status === filters.status);
  }

  if (filters.featuredOnly) {
    list = list.filter((p) => p.is_featured);
  }

  if (filters.bestsellersOnly) {
    list = list.filter((p) => p.is_bestseller);
  }

  if (filters.newArrivalsOnly) {
    list = list.filter((p) => p.is_new_arrival);
  }

  if (filters.sort === "name") {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  } else if (filters.sort === "newest") {
    list = [...list].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  } else {
    list = [...list].sort((a, b) => a.display_order - b.display_order);
  }

  const total = list.length;
  const start = (page - 1) * pageSize;
  const items = list.slice(start, start + pageSize);

  return { items, total, page, pageSize };
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { items } = await getPublishedProducts({ pageSize: 48 });
  return items.find((p) => p.slug === slug) ?? null;
}

export async function getRelatedProducts(
  product: Product,
  limit = 4
): Promise<Product[]> {
  const { items } = await getPublishedProducts({ pageSize: 48 });
  return items
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const aSame = a.category_id === product.category_id ? 0 : 1;
      const bSame = b.category_id === product.category_id ? 0 : 1;
      return aSame - bSame;
    })
    .slice(0, limit);
}

export async function getHomepageSections(): Promise<
  Record<string, HomepageSection>
> {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) return SEED_HOMEPAGE_SECTIONS;

  const supabase = await createClient();
  if (!supabase) return SEED_HOMEPAGE_SECTIONS;

  const { data, error } = await supabase
    .from("homepage_sections")
    .select("*")
    .eq("is_published", true);

  if (error || !data || data.length === 0) {
    return SEED_HOMEPAGE_SECTIONS;
  }

  const map: Record<string, HomepageSection> = { ...SEED_HOMEPAGE_SECTIONS };
  for (const row of data as HomepageSection[]) {
    map[row.section_key] = row;
  }
  return map;
}

export async function getManufacturingCapabilities(): Promise<
  ManufacturingCapability[]
> {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) return SEED_MANUFACTURING;

  const supabase = await createClient();
  if (!supabase) return SEED_MANUFACTURING;

  const { data, error } = await supabase
    .from("manufacturing_capabilities")
    .select("*")
    .eq("is_published", true)
    .order("display_order", { ascending: true });

  if (error || !data || data.length === 0) {
    return SEED_MANUFACTURING;
  }

  return data as ManufacturingCapability[];
}

export async function getApprovedTestimonials(): Promise<Testimonial[]> {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) return SEED_TESTIMONIALS;

  const supabase = await createClient();
  if (!supabase) return SEED_TESTIMONIALS;

  const { data, error } = await supabase
    .from("testimonials")
    .select("*")
    .eq("is_approved", true)
    .order("display_order", { ascending: true });

  if (error || !data || data.length === 0) {
    return SEED_TESTIMONIALS;
  }

  return data as Testimonial[];
}

export async function getPublicSiteSettings(): Promise<{
  contact: BusinessContactSettings;
  social: SocialLinksSettings;
  seo: SeoDefaultsSettings;
}> {
  const defaults = {
    contact: SEED_CONTACT_SETTINGS,
    social: SEED_SOCIAL_LINKS,
    seo: SEED_SEO_DEFAULTS,
  };

  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) return defaults;

  const supabase = await createClient();
  if (!supabase) return defaults;

  const { data, error } = await supabase
    .from("site_settings")
    .select("setting_key, setting_value")
    .eq("is_public", true);

  if (error || !data || data.length === 0) return defaults;

  const out = { ...defaults };
  for (const row of data) {
    if (row.setting_key === "business_contact" && row.setting_value) {
      out.contact = {
        ...SEED_CONTACT_SETTINGS,
        ...(row.setting_value as Partial<BusinessContactSettings>),
      };
    } else if (row.setting_key === "social_links" && row.setting_value) {
      out.social = {
        ...SEED_SOCIAL_LINKS,
        ...(row.setting_value as Partial<SocialLinksSettings>),
      };
    } else if (row.setting_key === "seo_defaults" && row.setting_value) {
      out.seo = {
        ...SEED_SEO_DEFAULTS,
        ...(row.setting_value as Partial<SeoDefaultsSettings>),
      };
    }
  }
  return out;
}
