import { z } from "zod";

export const enquiryTypeEnum = z.enum([
  "general",
  "product",
  "retail",
  "wholesale",
  "distribution",
  "bulk_order",
  "corporate_gifting",
]);

export const baseEnquirySchema = z.object({
  enquiry_type: enquiryTypeEnum,
  business_name: z.string().trim().max(180).optional().or(z.literal("")),
  contact_person: z
    .string()
    .trim()
    .min(2, "Please enter a contact person name (at least 2 characters).")
    .max(120),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(180),
  phone: z
    .string()
    .trim()
    .min(6, "Please enter a valid phone or WhatsApp number.")
    .max(30),
  city: z.string().trim().max(100).optional().or(z.literal("")),
  state: z.string().trim().max(100).optional().or(z.literal("")),
  country: z.string().trim().max(100).optional().or(z.literal("")),
  business_type: z.string().trim().max(100).optional().or(z.literal("")),
  interested_categories: z.array(z.string().trim()),
  estimated_order_quantity: z
    .string()
    .trim()
    .max(150)
    .optional()
    .or(z.literal("")),
  expected_purchase_frequency: z
    .string()
    .trim()
    .max(120)
    .optional()
    .or(z.literal("")),
  subject: z.string().trim().max(180).optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(5, "Please share a brief message about your requirement.")
    .max(3000),
  source_page: z.string().trim().max(200).optional(),
  product_id: z.string().uuid().optional().nullable(),
  product_name: z.string().trim().max(180).optional(),
  product_sku: z.string().trim().max(80).optional(),
  requested_quantity: z.string().trim().max(120).optional(),
  // Honeypot anti-spam field — must remain empty
  company_website: z.string().max(0).optional().or(z.literal("")),
});

export type BaseEnquiryInput = z.infer<typeof baseEnquirySchema>;

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(180),
  source: z.string().trim().max(60).optional(),
});
