"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CheckCircle2, Send } from "lucide-react";
import {
  baseEnquirySchema,
  type BaseEnquiryInput,
} from "@/lib/validators/enquiries";
import type { Category } from "@/types/database";

const BUSINESS_TYPES = [
  "Retailer",
  "Wholesaler",
  "Distributor",
  "Supermarket",
  "Bulk Buyer",
  "Corporate Buyer",
  "Other",
];

const FREQUENCIES = [
  "One-time / Trial Order",
  "Monthly",
  "Bi-monthly",
  "Quarterly",
  "Festive / Seasonal",
];

function mapBusinessTypeToEnquiryType(
  bizType?: string
): BaseEnquiryInput["enquiry_type"] {
  switch (bizType) {
    case "Retailer":
    case "Supermarket":
      return "retail";
    case "Distributor":
      return "distribution";
    case "Bulk Buyer":
      return "bulk_order";
    case "Corporate Buyer":
      return "corporate_gifting";
    default:
      return "wholesale";
  }
}

export function WholesaleEnquiryForm({
  categories,
}: {
  categories: Category[];
}) {
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [selectedCats, setSelectedCats] = useState<string[]>([]);

  const form = useForm<BaseEnquiryInput>({
    resolver: zodResolver(baseEnquirySchema),
    mode: "onBlur",
    defaultValues: {
      enquiry_type: "wholesale",
      business_name: "",
      contact_person: "",
      email: "",
      phone: "",
      city: "",
      state: "",
      country: "India",
      business_type: "Wholesaler",
      interested_categories: [],
      estimated_order_quantity: "",
      expected_purchase_frequency: "Monthly",
      message: "",
      source_page: "/wholesale",
      company_website: "",
    },
  });

  async function onSubmit(values: BaseEnquiryInput) {
    const payload: BaseEnquiryInput = {
      ...values,
      enquiry_type: mapBusinessTypeToEnquiryType(values.business_type),
      subject: `Wholesale Enquiry — ${values.business_name || values.contact_person}`,
    };

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Please check all required fields.");
        return;
      }
      setSubmittedRef(json.reference_code);
      toast.success("Wholesale enquiry submitted successfully.");
    } catch {
      toast.error("Network error while submitting wholesale enquiry.");
    }
  }

  if (submittedRef) {
    return (
      <div className="rounded-2xl border border-jade/30 bg-white p-8 sm:p-10 text-center space-y-4">
        <CheckCircle2
          className="mx-auto h-12 w-12 text-jade"
          aria-hidden="true"
        />
        <h3 className="font-serif text-3xl font-semibold text-plum-deep">
          Wholesale Enquiry Received
        </h3>
        <p className="text-sm text-charcoal/85 max-w-md mx-auto leading-relaxed">
          Thank you for reaching out to Sundaram. Your business enquiry has been
          logged under reference{" "}
          <span className="font-mono font-semibold text-plum">
            {submittedRef}
          </span>
          . Our trade team will contact you with catalogue specifications and
          supply options.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedRef(null);
            setSelectedCats([]);
            form.reset();
          }}
          className="inline-flex min-h-11 items-center rounded-full bg-plum px-6 py-2.5 text-sm font-semibold text-ivory-light"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  function toggleCategory(name: string) {
    const current = new Set(selectedCats);
    if (current.has(name)) current.delete(name);
    else current.add(name);
    const next = Array.from(current);
    setSelectedCats(next);
    form.setValue("interested_categories", next);
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="rounded-2xl border border-border-warm bg-white p-6 sm:p-8 shadow-sm space-y-5"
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
            htmlFor="wh-business-name"
            className="block text-xs font-semibold text-charcoal mb-1"
          >
            Business Name <span aria-hidden="true">*</span>
          </label>
          <input
            id="wh-business-name"
            type="text"
            required
            autoComplete="organization"
            {...form.register("business_name", {
              required: "Please enter your business name.",
            })}
            className="w-full min-h-11 rounded-lg border border-border-warm px-3.5 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="wh-contact-person"
            className="block text-xs font-semibold text-charcoal mb-1"
          >
            Contact Person <span aria-hidden="true">*</span>
          </label>
          <input
            id="wh-contact-person"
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
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="wh-email"
            className="block text-xs font-semibold text-charcoal mb-1"
          >
            Business Email <span aria-hidden="true">*</span>
          </label>
          <input
            id="wh-email"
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
            htmlFor="wh-phone"
            className="block text-xs font-semibold text-charcoal mb-1"
          >
            Phone / WhatsApp Number <span aria-hidden="true">*</span>
          </label>
          <input
            id="wh-phone"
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

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="wh-city"
            className="block text-xs font-semibold text-charcoal mb-1"
          >
            City
          </label>
          <input
            id="wh-city"
            type="text"
            autoComplete="address-level2"
            {...form.register("city")}
            className="w-full min-h-11 rounded-lg border border-border-warm px-3.5 text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="wh-state"
            className="block text-xs font-semibold text-charcoal mb-1"
          >
            State / Region
          </label>
          <input
            id="wh-state"
            type="text"
            autoComplete="address-level1"
            {...form.register("state")}
            className="w-full min-h-11 rounded-lg border border-border-warm px-3.5 text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="wh-country"
            className="block text-xs font-semibold text-charcoal mb-1"
          >
            Country
          </label>
          <input
            id="wh-country"
            type="text"
            autoComplete="country-name"
            {...form.register("country")}
            className="w-full min-h-11 rounded-lg border border-border-warm px-3.5 text-sm"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="wh-business-type"
            className="block text-xs font-semibold text-charcoal mb-1"
          >
            Business Type
          </label>
          <select
            id="wh-business-type"
            {...form.register("business_type")}
            className="w-full min-h-11 rounded-lg border border-border-warm bg-white px-3 text-sm"
          >
            {BUSINESS_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="wh-order-qty"
            className="block text-xs font-semibold text-charcoal mb-1"
          >
            Estimated Order Quantity
          </label>
          <input
            id="wh-order-qty"
            type="text"
            placeholder="e.g., 25 cartons / trial lot"
            {...form.register("estimated_order_quantity")}
            className="w-full min-h-11 rounded-lg border border-border-warm px-3.5 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="wh-frequency"
            className="block text-xs font-semibold text-charcoal mb-1"
          >
            Expected Purchase Frequency
          </label>
          <select
            id="wh-frequency"
            {...form.register("expected_purchase_frequency")}
            className="w-full min-h-11 rounded-lg border border-border-warm bg-white px-3 text-sm"
          >
            {FREQUENCIES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold text-charcoal">
          Interested Product Categories
        </legend>
        <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
          {categories.map((cat) => (
            <label
              key={cat.id}
              className="flex items-center gap-2.5 rounded-xl border border-border-warm bg-ivory-light px-3.5 py-2.5 text-sm cursor-pointer hover:border-gold"
            >
              <input
                type="checkbox"
                checked={selectedCats.includes(cat.name)}
                onChange={() => toggleCategory(cat.name)}
                className="accent-plum h-4 w-4"
              />
              <span className="font-medium text-charcoal">{cat.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label
          htmlFor="wh-message"
          className="block text-xs font-semibold text-charcoal mb-1"
        >
          Additional Message / Territory Details <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="wh-message"
          rows={4}
          required
          placeholder="Tell us about your distribution region, retail outlets, or specific fragrances of interest..."
          {...form.register("message")}
          className="w-full rounded-lg border border-border-warm p-3.5 text-sm"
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
        className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-terracotta px-8 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-terracotta/90 disabled:opacity-60"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        {form.formState.isSubmitting
          ? "Submitting Enquiry..."
          : "Submit Wholesale Enquiry"}
      </button>
    </form>
  );
}
