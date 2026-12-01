"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { X, CheckCircle2, Send } from "lucide-react";
import {
  baseEnquirySchema,
  type BaseEnquiryInput,
} from "@/lib/validators/enquiries";
import type { Product } from "@/types/database";

interface ProductEnquiryDialogProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductEnquiryDialog({
  product,
  onClose,
}: ProductEnquiryDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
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
      interested_categories: [],
      message: "",
      company_website: "",
    },
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (product) {
      form.reset({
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
        subject: `Product Enquiry: ${product.name} (${product.sku})`,
        message: `I would like retail/wholesale details for ${product.name} (SKU: ${product.sku}).`,
        product_id: product.id,
        product_name: product.name,
        product_sku: product.sku,
        source_page:
          typeof window !== "undefined" ? window.location.pathname : "/products",
        company_website: "",
      });
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [product, form]);

  async function onSubmit(values: BaseEnquiryInput) {
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Please check your enquiry details.");
        return;
      }
      setSubmittedRef(json.reference_code);
      toast.success("Product enquiry submitted successfully.");
    } catch {
      toast.error("Network error submitting enquiry.");
    }
  }

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="product-enquiry-title"
      onClose={() => {
        setSubmittedRef(null);
        onClose();
      }}
      className="m-auto w-[min(94vw,38rem)] rounded-2xl border border-gold/30 bg-ivory-light p-6 sm:p-7 text-charcoal shadow-2xl"
    >
      {product && (
        <div>
          <div className="flex items-start justify-between gap-4 border-b border-border-warm pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
                Direct Manufacturer Enquiry
              </p>
              <h1
                id="product-enquiry-title"
                className="font-serif text-2xl font-semibold text-plum-deep mt-0.5"
              >
                Enquire About {product.name}
              </h1>
              <p className="text-xs font-mono text-muted mt-1">
                SKU: {product.sku} • {product.fragrance_family}
              </p>
            </div>
            <form method="dialog">
              <button
                type="submit"
                aria-label="Close product enquiry form"
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-border-warm text-charcoal hover:bg-ivory"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          {submittedRef ? (
            <div className="py-8 text-center space-y-4">
              <CheckCircle2
                className="mx-auto h-12 w-12 text-jade"
                aria-hidden="true"
              />
              <h2 className="font-serif text-2xl font-semibold text-plum-deep">
                Enquiry Received
              </h2>
              <p className="text-sm text-charcoal/85 max-w-md mx-auto">
                Thank you. Your enquiry for <strong>{product.name}</strong>{" "}
                ({product.sku}) has been logged under reference{" "}
                <span className="font-mono font-semibold text-plum">
                  {submittedRef}
                </span>
                .
              </p>
              <form method="dialog">
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-plum px-6 py-2.5 text-sm font-semibold text-ivory-light"
                >
                  Done
                </button>
              </form>
            </div>
          ) : (
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="mt-5 space-y-4"
              noValidate
            >
              {/* Anti-spam honeypot */}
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
                    htmlFor="pe-contact-person"
                    className="block text-xs font-semibold text-charcoal mb-1"
                  >
                    Contact Person <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="pe-contact-person"
                    type="text"
                    autoFocus
                    required
                    autoComplete="name"
                    {...form.register("contact_person")}
                    className="w-full min-h-11 rounded-lg border border-border-warm bg-white px-3.5 text-sm"
                  />
                  {form.formState.errors.contact_person && (
                    <p className="mt-1 text-xs text-red-700" role="alert">
                      {form.formState.errors.contact_person.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="pe-business-name"
                    className="block text-xs font-semibold text-charcoal mb-1"
                  >
                    Business / Store Name
                  </label>
                  <input
                    id="pe-business-name"
                    type="text"
                    autoComplete="organization"
                    {...form.register("business_name")}
                    className="w-full min-h-11 rounded-lg border border-border-warm bg-white px-3.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="pe-email"
                    className="block text-xs font-semibold text-charcoal mb-1"
                  >
                    Email <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="pe-email"
                    type="email"
                    required
                    autoComplete="email"
                    {...form.register("email")}
                    className="w-full min-h-11 rounded-lg border border-border-warm bg-white px-3.5 text-sm"
                  />
                  {form.formState.errors.email && (
                    <p className="mt-1 text-xs text-red-700" role="alert">
                      {form.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="pe-phone"
                    className="block text-xs font-semibold text-charcoal mb-1"
                  >
                    Phone / WhatsApp <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="pe-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    {...form.register("phone")}
                    className="w-full min-h-11 rounded-lg border border-border-warm bg-white px-3.5 text-sm"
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
                    htmlFor="pe-enquiry-type"
                    className="block text-xs font-semibold text-charcoal mb-1"
                  >
                    Enquiry Channel
                  </label>
                  <select
                    id="pe-enquiry-type"
                    {...form.register("enquiry_type")}
                    className="w-full min-h-11 rounded-lg border border-border-warm bg-white px-3 text-sm"
                  >
                    <option value="product">Product Information</option>
                    <option value="retail">Retail Store</option>
                    <option value="wholesale">Wholesale</option>
                    <option value="distribution">Distribution</option>
                    <option value="bulk_order">Bulk Order</option>
                    <option value="corporate_gifting">Corporate Gifting</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pe-quantity"
                    className="block text-xs font-semibold text-charcoal mb-1"
                  >
                    Estimated Quantity
                  </label>
                  <input
                    id="pe-quantity"
                    type="text"
                    placeholder="e.g., 10 cartons / trial batch"
                    {...form.register("estimated_order_quantity")}
                    className="w-full min-h-11 rounded-lg border border-border-warm bg-white px-3.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="pe-message"
                  className="block text-xs font-semibold text-charcoal mb-1"
                >
                  Requirement Notes <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="pe-message"
                  rows={3}
                  required
                  {...form.register("message")}
                  className="w-full rounded-lg border border-border-warm bg-white p-3 text-sm"
                />
                {form.formState.errors.message && (
                  <p className="mt-1 text-xs text-red-700" role="alert">
                    {form.formState.errors.message.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="submit"
                  disabled={form.formState.isSubmitting}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-terracotta px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-terracotta/90 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {form.formState.isSubmitting
                    ? "Submitting..."
                    : "Send Product Enquiry"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </dialog>
  );
}
