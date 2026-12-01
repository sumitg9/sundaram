import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function formatSupplyStatus(status: string): string {
  const map: Record<string, string> = {
    in_stock: "In Stock",
    made_to_order: "Made to Order",
    bulk_ready: "Bulk Ready",
    limited: "Limited Batch",
  };
  return map[status] ?? status;
}

export function formatEnquiryType(type: string): string {
  const map: Record<string, string> = {
    general: "General",
    product: "Product Information",
    retail: "Retail Partnership",
    wholesale: "Wholesale",
    distribution: "Distribution",
    bulk_order: "Bulk Order",
    corporate_gifting: "Corporate Gifting",
  };
  return map[type] ?? type;
}

export function formatEnquiryStatus(status: string): string {
  const map: Record<string, string> = {
    new: "New",
    contacted: "Contacted",
    follow_up_required: "Follow-up Required",
    quotation_sent: "Quotation Sent",
    negotiation: "Negotiation",
    converted: "Converted",
    lost: "Lost",
    closed: "Closed",
  };
  return map[status] ?? status;
}

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: undefined,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function getWhatsAppHref(number: string, text?: string): string {
  const digits = number.replace(/[^\d]/g, "");
  if (!digits || /^910+$/.test(digits) || /^0+$/.test(digits)) {
    return "#whatsapp-configure";
  }
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${digits}${query}`;
}

export function isPlaceholderContact(value?: string | null): boolean {
  if (!value) return true;
  return (
    value.includes("[Update in Admin") ||
    value.includes("Configure in Admin") ||
    value.includes("00000 00000") ||
    value.includes("sundaram-example.com")
  );
}
