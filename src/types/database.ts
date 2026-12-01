export type AppRole = "super_admin" | "content_manager" | "sales_manager";

export type ProductStatus = "active" | "draft" | "discontinued" | "seasonal";
export type SupplyStatus = "in_stock" | "made_to_order" | "bulk_ready" | "limited";

export type EnquiryType =
  | "general"
  | "product"
  | "retail"
  | "wholesale"
  | "distribution"
  | "bulk_order"
  | "corporate_gifting";

export type EnquiryStatus =
  | "new"
  | "contacted"
  | "follow_up_required"
  | "quotation_sent"
  | "negotiation"
  | "converted"
  | "lost"
  | "closed";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserRoleRow {
  id: string;
  user_id: string;
  role: AppRole;
  assigned_by: string | null;
  created_at: string;
}

export interface StaffUser {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  roles: AppRole[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  image_url: string | null;
  accent_color: string | null;
  display_order: number;
  is_published: boolean;
  seo_title: string | null;
  seo_description: string | null;
  created_at?: string;
  updated_at?: string;
  subcategories?: Subcategory[];
  product_count?: number;
}

export interface Subcategory {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_published: boolean;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  alt_text: string;
  is_primary: boolean;
  sort_order: number;
}

export interface ProductFeature {
  id: string;
  product_id: string;
  feature_text: string;
  sort_order: number;
}

export interface ProductPackSize {
  id: string;
  product_id: string;
  label: string;
  stick_count: string | null;
  net_weight: string | null;
  packaging_type: string | null;
  sort_order: number;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  variant_name: string;
  sku_suffix: string | null;
  pack_format: string | null;
  is_available: boolean;
  sort_order: number;
}

export interface Product {
  id: string;
  category_id: string;
  subcategory_id: string | null;
  name: string;
  slug: string;
  sku: string;
  short_description: string;
  description: string;
  fragrance_family: string;
  fragrance_notes: string[];
  burn_time: string | null;
  stick_count: string | null;
  stick_length: string | null;
  packaging_details: string | null;
  badges: string[];
  status: ProductStatus;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  is_published: boolean;
  show_wholesale_info: boolean;
  wholesale_packaging: string | null;
  moq: string | null;
  bulk_supply_available: boolean;
  custom_packaging_available: boolean;
  manufacturing_lead_time: string | null;
  supply_status: SupplyStatus;
  seo_title: string | null;
  seo_description: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
  category?: Category | null;
  subcategory?: Subcategory | null;
  images?: ProductImage[];
  features?: ProductFeature[];
  pack_sizes?: ProductPackSize[];
  variants?: ProductVariant[];
}

export interface ProductInternalDetails {
  product_id: string;
  internal_cost_notes: string | null;
  raw_material_source: string | null;
  internal_margin_notes: string | null;
  updated_at: string;
}

export interface Testimonial {
  id: string;
  author_name: string;
  business_name: string | null;
  role_title: string | null;
  location: string | null;
  quote: string;
  partner_type: string;
  is_approved: boolean;
  display_order: number;
}

export interface ManufacturingCapability {
  id: string;
  section_key: string;
  title: string;
  subtitle: string | null;
  description: string;
  metric_value: string | null;
  metric_label: string | null;
  image_url: string | null;
  step_number: number | null;
  is_published: boolean;
  display_order: number;
}

export interface HomepageSection {
  id: string;
  section_key: string;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  body: string | null;
  cta_primary_label: string | null;
  cta_primary_href: string | null;
  cta_secondary_label: string | null;
  cta_secondary_href: string | null;
  image_url: string | null;
  metadata: Record<string, unknown>;
  is_published: boolean;
  display_order: number;
}

export interface BusinessContactSettings {
  brand_name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city_state: string;
  business_hours: string;
  map_embed_url: string;
}

export interface SocialLinksSettings {
  instagram: string;
  facebook: string;
  linkedin: string;
  youtube: string;
}

export interface SeoDefaultsSettings {
  site_title: string;
  site_description: string;
  keywords: string[];
}

export interface Enquiry {
  id: string;
  reference_code: string;
  enquiry_type: EnquiryType;
  status: EnquiryStatus;
  business_name: string | null;
  contact_person: string;
  email: string;
  phone: string;
  city: string | null;
  state: string | null;
  country: string | null;
  business_type: string | null;
  interested_categories: string[];
  estimated_order_quantity: string | null;
  expected_purchase_frequency: string | null;
  subject: string | null;
  message: string;
  source_page: string | null;
  created_at: string;
  updated_at: string;
  products?: EnquiryProduct[];
  notes?: EnquiryNote[];
  assignment?: EnquiryAssignment | null;
}

export interface EnquiryProduct {
  id: string;
  enquiry_id: string;
  product_id: string | null;
  product_name: string;
  sku: string | null;
  requested_quantity: string | null;
}

export interface EnquiryNote {
  id: string;
  enquiry_id: string;
  author_id: string;
  note: string;
  status_snapshot: EnquiryStatus | null;
  created_at: string;
  author?: { full_name: string; email: string } | null;
}

export interface EnquiryAssignment {
  id: string;
  enquiry_id: string;
  assigned_to: string;
  assigned_by: string | null;
  assigned_at: string;
  assignee?: { id: string; full_name: string; email: string } | null;
}
