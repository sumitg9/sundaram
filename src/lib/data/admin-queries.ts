import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  Category,
  Enquiry,
  HomepageSection,
  ManufacturingCapability,
  Product,
  ProductInternalDetails,
  StaffUser,
  Testimonial,
} from "@/types/database";

export interface AdminOverviewStats {
  totalProducts: number;
  activeProducts: number;
  totalCategories: number;
  totalEnquiries: number;
  newEnquiries: number;
  wholesaleEnquiries: number;
  distributorEnquiries: number;
  convertedEnquiries: number;
  recentEnquiries: Enquiry[];
  recentProducts: Product[];
  enquiryTrends: { label: string; count: number }[];
}

export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  const supabase = await createClient();
  if (!supabase) {
    return {
      totalProducts: 0,
      activeProducts: 0,
      totalCategories: 0,
      totalEnquiries: 0,
      newEnquiries: 0,
      wholesaleEnquiries: 0,
      distributorEnquiries: 0,
      convertedEnquiries: 0,
      recentEnquiries: [],
      recentProducts: [],
      enquiryTrends: [],
    };
  }

  const [productsRes, catsRes, enquiriesRes] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, sku, status, is_published, updated_at, slug")
      .order("updated_at", { ascending: false }),
    supabase.from("categories").select("id"),
    supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  const products = (productsRes.data ?? []) as Product[];
  const categories = catsRes.data ?? [];
  const enquiries = (enquiriesRes.data ?? []) as Enquiry[];

  // Build 6-month / recent trend buckets
  const bucketMap = new Map<string, number>();
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = d.toLocaleDateString("en-IN", {
      month: "short",
      year: "2-digit",
    });
    bucketMap.set(key, 0);
  }
  for (const e of enquiries) {
    const key = new Date(e.created_at).toLocaleDateString("en-IN", {
      month: "short",
      year: "2-digit",
    });
    if (bucketMap.has(key)) {
      bucketMap.set(key, (bucketMap.get(key) ?? 0) + 1);
    }
  }

  return {
    totalProducts: products.length,
    activeProducts: products.filter((p) => p.is_published && p.status === "active")
      .length,
    totalCategories: categories.length,
    totalEnquiries: enquiries.length,
    newEnquiries: enquiries.filter((e) => e.status === "new").length,
    wholesaleEnquiries: enquiries.filter((e) => e.enquiry_type === "wholesale")
      .length,
    distributorEnquiries: enquiries.filter(
      (e) => e.enquiry_type === "distribution"
    ).length,
    convertedEnquiries: enquiries.filter((e) => e.status === "converted")
      .length,
    recentEnquiries: enquiries.slice(0, 6),
    recentProducts: products.slice(0, 5),
    enquiryTrends: Array.from(bucketMap.entries()).map(([label, count]) => ({
      label,
      count,
    })),
  };
}

export async function getAdminProducts(): Promise<Product[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("products")
    .select(
      `*, category:categories(*), subcategory:subcategories(*),
       images:product_images(*), features:product_features(*),
       pack_sizes:product_pack_sizes(*), variants:product_variants(*)`
    )
    .order("display_order", { ascending: true });

  return ((data ?? []) as Product[]).map((p) => ({
    ...p,
    images: [...(p.images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    features: [...(p.features ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    pack_sizes: [...(p.pack_sizes ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    ),
    variants: [...(p.variants ?? [])].sort((a, b) => a.sort_order - b.sort_order),
  }));
}

export async function getProductInternalDetails(
  productId: string
): Promise<ProductInternalDetails | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("product_internal_details")
    .select("*")
    .eq("product_id", productId)
    .maybeSingle();

  return data as ProductInternalDetails | null;
}

export async function getAdminCategories(): Promise<Category[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const [catsRes, prodCountsRes] = await Promise.all([
    supabase
      .from("categories")
      .select("*, subcategories(*)")
      .order("display_order", { ascending: true }),
    supabase.from("products").select("category_id"),
  ]);

  const counts = new Map<string, number>();
  for (const row of prodCountsRes.data ?? []) {
    counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
  }

  return ((catsRes.data ?? []) as Category[]).map((c) => ({
    ...c,
    product_count: counts.get(c.id) ?? 0,
    subcategories: [...(c.subcategories ?? [])].sort(
      (a, b) => a.display_order - b.display_order
    ),
  }));
}

export async function getAdminEnquiries(): Promise<Enquiry[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("enquiries")
    .select(
      `*,
       products:enquiry_products(*),
       notes:enquiry_notes(*, author:profiles(full_name, email)),
       assignment:enquiry_assignments(*, assignee:profiles!enquiry_assignments_assigned_to_fkey(id, full_name, email))`
    )
    .order("created_at", { ascending: false });

  return ((data ?? []) as unknown as Enquiry[]).map((e) => ({
    ...e,
    assignment: Array.isArray(e.assignment)
      ? e.assignment[0] ?? null
      : e.assignment ?? null,
    notes: [...(e.notes ?? [])].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ),
  }));
}

export async function getAdminStaffList(): Promise<StaffUser[]> {
  const client = createAdminClient() ?? (await createClient());
  if (!client) return [];

  const { data: profiles } = await client
    .from("profiles")
    .select("id, email, full_name, is_active")
    .order("created_at", { ascending: true });

  const { data: roleRows } = await client
    .from("user_roles")
    .select("user_id, role");

  const rolesByUser = new Map<string, StaffUser["roles"]>();
  for (const r of roleRows ?? []) {
    const arr = rolesByUser.get(r.user_id) ?? [];
    arr.push(r.role);
    rolesByUser.set(r.user_id, arr);
  }

  return (profiles ?? []).map((p) => ({
    id: p.id,
    email: p.email,
    full_name: p.full_name || p.email,
    is_active: p.is_active,
    roles: rolesByUser.get(p.id) ?? [],
  }));
}

export async function getAdminCmsData(): Promise<{
  sections: HomepageSection[];
  capabilities: ManufacturingCapability[];
  testimonials: Testimonial[];
  settings: Record<string, Record<string, unknown>>;
}> {
  const supabase = await createClient();
  if (!supabase) {
    return { sections: [], capabilities: [], testimonials: [], settings: {} };
  }

  const [secRes, capRes, testRes, setRes] = await Promise.all([
    supabase
      .from("homepage_sections")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase
      .from("manufacturing_capabilities")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase
      .from("testimonials")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase.from("site_settings").select("*"),
  ]);

  const settings: Record<string, Record<string, unknown>> = {};
  for (const s of setRes.data ?? []) {
    settings[s.setting_key] = s.setting_value as Record<string, unknown>;
  }

  return {
    sections: (secRes.data ?? []) as HomepageSection[],
    capabilities: (capRes.data ?? []) as ManufacturingCapability[],
    testimonials: (testRes.data ?? []) as Testimonial[],
    settings,
  };
}
