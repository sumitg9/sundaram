"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  CheckCircle2,
  Clock,
  Layers,
  Package,
  Ruler,
  Send,
  ShieldCheck,
  Factory,
} from "lucide-react";
import type { Product } from "@/types/database";
import {
  baseEnquirySchema,
  type BaseEnquiryInput,
} from "@/lib/validators/enquiries";
import { cn, formatSupplyStatus } from "@/lib/utils";

export function ProductDetailView({ product }: { product: Product }) {
  const images =
    product.images && product.images.length > 0
      ? product.images
      : [
          {
            id: "default",
            product_id: product.id,
            image_url: "/images/cat-meditative.jpg",
            alt_text: product.name,
            is_primary: true,
            sort_order: 0,
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const form = useForm<BaseEnquiryInput>({
    resolver: zodResolver(baseEnquirySchema),
    mode: "onBlur",
    defaultValues: {
      enquiry_type: "product",
      contact_person: "",
      business_name: "",
      email: "",
      phone: "",
      city: "",
      state: "",
      country: "India",
      estimated_order_quantity: "",
      interested_categories: product.category?.name
        ? [product.category.name]
        : [],
      subject: `Enquiry for ${product.name} (${product.sku})`,
      message: `Hello Sundaram Team, please share product & trade supply details for ${product.name} (SKU: ${product.sku}).`,
      product_id: product.id,
      product_name: product.name,
      product_sku: product.sku,
      source_page: `/products/${product.slug}`,
      company_website: "",
    },
  });

  async function onSubmit(values: BaseEnquiryInput) {
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Please check the form fields.");
        return;
      }
      setSubmittedRef(json.reference_code);
      toast.success("Enquiry submitted successfully.");
    } catch {
      toast.error("Network error submitting enquiry.");
    }
  }

  const activeImage = images[activeIndex] ?? images[0];

  return (
    <div className="space-y-16">
      {/* Upper Product Showcase */}
      <div className="grid gap-10 lg:grid-cols-12 items-start">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-4/3 overflow-hidden rounded-3xl border border-border-warm bg-plum-deep/5 shadow-md">
            <Image
              src={activeImage.image_url}
              alt={activeImage.alt_text || product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View image ${idx + 1} of ${product.name}`}
                  className={cn(
                    "relative h-20 w-24 overflow-hidden rounded-xl border-2 transition",
                    activeIndex === idx
                      ? "border-plum shadow-sm"
                      : "border-border-warm opacity-75 hover:opacity-100"
                  )}
                >
                  <Image
                    src={img.image_url}
                    alt={img.alt_text || product.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Specifications & Summary */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-jade/12 px-3 py-1 text-xs font-semibold text-jade">
                {product.category?.name || product.fragrance_family}
              </span>
              {product.subcategory && (
                <span className="rounded-full bg-ivory px-3 py-1 text-xs font-medium text-plum border border-border-warm">
                  {product.subcategory.name}
                </span>
              )}
              {product.badges.map((b) => (
                <span
                  key={b}
                  className="rounded-full bg-plum text-gold-light px-3 py-1 text-xs font-semibold"
                >
                  {b}
                </span>
              ))}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-plum-deep leading-tight">
              {product.name}
            </h1>

            <p className="text-xs font-mono text-muted">
              SKU: <span className="text-charcoal font-semibold">{product.sku}</span>{" "}
              • Availability:{" "}
              <span className="text-jade font-sans font-semibold">
                {formatSupplyStatus(product.supply_status)}
              </span>
            </p>
          </div>

          <p className="text-base leading-relaxed text-charcoal/90">
            {product.description}
          </p>

          {/* Fragrance Notes */}
          {product.fragrance_notes.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-muted">
                Fragrance Notes
              </h2>
              <div className="flex flex-wrap gap-2">
                {product.fragrance_notes.map((note) => (
                  <span
                    key={note}
                    className="rounded-full border border-gold/40 bg-ivory px-3.5 py-1 text-xs font-semibold text-plum-deep"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Core Specs Grid */}
          <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-border-warm bg-ivory-card p-5 text-sm">
            <div className="flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-plum mt-1 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-muted">Burn Time</dt>
                <dd className="font-semibold text-charcoal">
                  {product.burn_time || "Standard"}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Layers className="h-4 w-4 text-plum mt-1 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-muted">Stick Count</dt>
                <dd className="font-semibold text-charcoal">
                  {product.stick_count || "Configurable per pack"}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Ruler className="h-4 w-4 text-plum mt-1 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-muted">Stick Length</dt>
                <dd className="font-semibold text-charcoal">
                  {product.stick_length || "Standard"}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Package className="h-4 w-4 text-plum mt-1 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs text-muted">Packaging</dt>
                <dd className="font-semibold text-charcoal">
                  {product.packaging_details || "Protective retail box"}
                </dd>
              </div>
            </div>
          </dl>

          {/* Features */}
          {product.features && product.features.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-muted">
                Key Highlights
              </h2>
              <ul className="space-y-2">
                {product.features.map((f) => (
                  <li
                    key={f.id}
                    className="flex items-start gap-2.5 text-sm text-charcoal/90"
                  >
                    <CheckCircle2
                      className="h-4 w-4 text-jade mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{f.feature_text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Pack Sizes & Variants */}
          {((product.pack_sizes && product.pack_sizes.length > 0) ||
            (product.variants && product.variants.length > 0)) && (
            <div className="grid sm:grid-cols-2 gap-4">
              {product.pack_sizes && product.pack_sizes.length > 0 && (
                <div className="rounded-xl border border-border-warm bg-ivory/70 p-4 space-y-2">
                  <h2 className="text-xs font-semibold uppercase tracking-widest text-plum">
                    Pack Formats
                  </h2>
                  <ul className="space-y-1.5 text-xs text-charcoal/85">
                    {product.pack_sizes.map((ps) => (
                      <li key={ps.id} className="flex justify-between gap-2">
                        <span className="font-semibold">{ps.label}</span>
                        <span className="text-muted">
                          {ps.packaging_type || ps.stick_count || "Standard"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {product.variants && product.variants.length > 0 && (
                <div className="rounded-xl border border-border-warm bg-ivory/70 p-4 space-y-2">
                  <h2 className="text-xs font-semibold uppercase tracking-widest text-plum">
                    Available Variants
                  </h2>
                  <ul className="space-y-1.5 text-xs text-charcoal/85">
                    {product.variants.map((v) => (
                      <li key={v.id} className="flex justify-between gap-2">
                        <span className="font-semibold">{v.variant_name}</span>
                        <span className="text-muted">
                          {v.pack_format || v.sku_suffix || "Available"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Configurable Public Wholesale Information */}
          {product.show_wholesale_info && (
            <div className="rounded-2xl border border-gold/40 bg-plum-deep text-ivory-light p-5 space-y-3">
              <div className="flex items-center gap-2 text-gold-light text-xs font-semibold uppercase tracking-widest">
                <Factory className="h-4 w-4" aria-hidden="true" />
                <span>Wholesale &amp; Manufacturing Supply</span>
              </div>
              <dl className="grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-ivory/65">Wholesale Packaging</dt>
                  <dd className="font-semibold text-ivory-light mt-0.5">
                    {product.wholesale_packaging || "Master Cartons"}
                  </dd>
                </div>
                <div>
                  <dt className="text-ivory/65">Minimum Order Quantity (MOQ)</dt>
                  <dd className="font-semibold text-ivory-light mt-0.5">
                    {product.moq || "Upon Enquiry"}
                  </dd>
                </div>
                <div>
                  <dt className="text-ivory/65">Bulk Supply &amp; Custom Packing</dt>
                  <dd className="font-semibold text-gold-light mt-0.5">
                    {product.bulk_supply_available
                      ? "Bulk Supply Ready"
                      : "Standard Supply"}{" "}
                    •{" "}
                    {product.custom_packaging_available
                      ? "Custom Trade Packing Available"
                      : "Standard Branded Packing"}
                  </dd>
                </div>
                <div>
                  <dt className="text-ivory/65">Manufacturing Lead Time</dt>
                  <dd className="font-semibold text-ivory-light mt-0.5">
                    {product.manufacturing_lead_time || "Confirmed with quote"}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <div className="pt-1">
            <a
              href="#enquire"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-terracotta px-7 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-terracotta/90"
            >
              Request Retail or Wholesale Quote
            </a>
          </div>
        </div>
      </div>

      {/* Pre-filled Product Enquiry Section */}
      <section
        id="enquire"
        className="rounded-3xl border border-gold/35 bg-ivory p-6 sm:p-10 shadow-xs"
      >
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
              Product Enquiry
            </p>
            <h2 className="font-serif text-3xl font-semibold text-plum-deep">
              Enquire About {product.name}
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Submit your requirement for retail supply, regional distribution,
              or bulk master cartons. Your selected SKU is attached
              automatically.
            </p>
            <div className="rounded-xl border border-border-warm bg-white p-4 space-y-1 text-xs">
              <p className="font-semibold text-plum-deep">{product.name}</p>
              <p className="font-mono text-muted">SKU: {product.sku}</p>
              <p className="text-jade font-medium">
                Collection: {product.category?.name || product.fragrance_family}
              </p>
            </div>
            <p className="flex items-center gap-2 text-xs text-muted pt-1">
              <ShieldCheck className="h-4 w-4 text-jade shrink-0" aria-hidden="true" />
              Direct manufacturer response — no middlemen.
            </p>
          </div>

          <div className="lg:col-span-7">
            {submittedRef ? (
              <div className="rounded-2xl bg-white border border-jade/30 p-8 text-center space-y-3">
                <CheckCircle2
                  className="mx-auto h-10 w-10 text-jade"
                  aria-hidden="true"
                />
                <h3 className="font-serif text-2xl font-semibold text-plum-deep">
                  Enquiry Sent Successfully
                </h3>
                <p className="text-sm text-muted">
                  Reference:{" "}
                  <span className="font-mono font-semibold text-plum">
                    {submittedRef}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="inline-flex min-h-10 items-center rounded-full border border-plum/30 px-5 py-2 text-xs font-semibold text-plum"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="rounded-2xl bg-white border border-border-warm p-6 space-y-4"
                noValidate
              >
                <input
                  type="text"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="hidden"
                  {...form.register("company_website")}
                />

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="pd-contact-person"
                      className="block text-xs font-semibold mb-1"
                    >
                      Full Name <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="pd-contact-person"
                      type="text"
                      required
                      autoComplete="name"
                      {...form.register("contact_person")}
                      className="w-full min-h-11 rounded-lg border border-border-warm px-3.5 text-sm"
                    />
                    {form.formState.errors.contact_person && (
                      <p className="mt-1 text-xs text-red-700" role="alert">
                        {form.formState.errors.contact_person.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="pd-business-name"
                      className="block text-xs font-semibold mb-1"
                    >
                      Business / Store Name
                    </label>
                    <input
                      id="pd-business-name"
                      type="text"
                      autoComplete="organization"
                      {...form.register("business_name")}
                      className="w-full min-h-11 rounded-lg border border-border-warm px-3.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="pd-email"
                      className="block text-xs font-semibold mb-1"
                    >
                      Email <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="pd-email"
                      type="email"
                      required
                      autoComplete="email"
                      {...form.register("email")}
                      className="w-full min-h-11 rounded-lg border border-border-warm px-3.5 text-sm"
                    />
                    {form.formState.errors.email && (
                      <p className="mt-1 text-xs text-red-700" role="alert">
                        {form.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="pd-phone"
                      className="block text-xs font-semibold mb-1"
                    >
                      Phone / WhatsApp <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="pd-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      {...form.register("phone")}
                      className="w-full min-h-11 rounded-lg border border-border-warm px-3.5 text-sm"
                    />
                    {form.formState.errors.phone && (
                      <p className="mt-1 text-xs text-red-700" role="alert">
                        {form.formState.errors.phone.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="pd-type"
                      className="block text-xs font-semibold mb-1"
                    >
                      Enquiry Type
                    </label>
                    <select
                      id="pd-type"
                      {...form.register("enquiry_type")}
                      className="w-full min-h-11 rounded-lg border border-border-warm px-3 text-sm bg-white"
                    >
                      <option value="product">Product Information</option>
                      <option value="retail">Retail Partnership</option>
                      <option value="wholesale">Wholesale</option>
                      <option value="distribution">Distribution</option>
                      <option value="bulk_order">Bulk Order</option>
                      <option value="corporate_gifting">Corporate Gifting</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="pd-qty"
                      className="block text-xs font-semibold mb-1"
                    >
                      Estimated Quantity
                    </label>
                    <input
                      id="pd-qty"
                      type="text"
                      placeholder="e.g., 20 master cartons"
                      {...form.register("estimated_order_quantity")}
                      className="w-full min-h-11 rounded-lg border border-border-warm px-3.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="pd-message"
                    className="block text-xs font-semibold mb-1"
                  >
                    Message <span aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="pd-message"
                    rows={3}
                    required
                    {...form.register("message")}
                    className="w-full rounded-lg border border-border-warm p-3 text-sm"
                  />
                  {form.formState.errors.message && (
                    <p className="mt-1 text-xs text-red-700" role="alert">
                      {form.formState.errors.message.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={form.formState.isSubmitting}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-plum px-6 py-2.5 text-sm font-semibold text-ivory-light transition hover:bg-plum-deep disabled:opacity-60"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {form.formState.isSubmitting
                    ? "Submitting..."
                    : "Submit Product Enquiry"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
